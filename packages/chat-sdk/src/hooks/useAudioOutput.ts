import { useState, useCallback, useRef, useEffect } from 'react';

interface UseTtsPlayerOptions {
  wsEndpoint?: string;
  enabled?: boolean;
}

// Sentence-end detection regex (Chinese and English punctuation)
const SENTENCE_END = /[。！？.!?]\s*$/;

/**
 * Split text into sentences by punctuation.
 * Used for replay: breaks a full message into speakable chunks.
 */
function splitIntoSentences(text: string): string[] {
  const parts = text.split(/(?<=[。！？.!?])\s*/);
  return parts.filter(Boolean);
}

/**
 * Core TTS player hook.
 *
 * Manages a WebSocket connection to the backend TTS proxy,
 * an AudioContext-based playback queue, sentence buffering
 * for streaming text, and global enable/disable state.
 */
export function useTtsPlayer(options: UseTtsPlayerOptions = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingQueueRef = useRef(false);
  const sentenceBufferRef = useRef('');
  const sessionReadyRef = useRef(false);
  const enabledRef = useRef(options.enabled ?? true);

  // Keep enabledRef in sync
  useEffect(() => {
    enabledRef.current = options.enabled ?? true;
  }, [options.enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  /** Get or create an AudioContext */
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }
    return audioContextRef.current;
  }, []);

  /** Play the next item in the audio queue */
  const playNextInQueue = useCallback(() => {
    if (audioQueueRef.current.length === 0) {
      isPlayingQueueRef.current = false;
      setIsPlaying(false);
      return;
    }

    isPlayingQueueRef.current = true;
    setIsPlaying(true);

    const audioBuffer = audioQueueRef.current.shift()!;
    const ctx = getAudioContext();

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    sourceNodeRef.current = source;

    source.onended = () => {
      sourceNodeRef.current = null;
      playNextInQueue();
    };

    source.start();
  }, [getAudioContext]);

  /** Enqueue an audio chunk (base64 encoded MP3) for playback */
  const enqueueAudio = useCallback(async (base64Audio: string) => {
    const binaryStr = atob(base64Audio);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    
    const ctx = getAudioContext();
    
    try {
      const audioBuffer = await ctx.decodeAudioData(bytes.buffer);
      audioQueueRef.current.push(audioBuffer);
      
      if (!isPlayingQueueRef.current) {
        playNextInQueue();
      }
    } catch (err) {
      console.error('[TTS] Audio decode error:', err);
    }
  }, [playNextInQueue, getAudioContext]);

  /** Connect to the TTS WebSocket proxy */
  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

    const endpoint = options.wsEndpoint || 'ws://localhost:3001/ws/tts';
    const ws = new WebSocket(endpoint);
    wsRef.current = ws;
    sessionReadyRef.current = false;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'session.ready' || data.type === 'session.created' || data.type === 'session.updated') {
          sessionReadyRef.current = true;
        } else if (data.type === 'response.audio.delta' && data.delta) {
          enqueueAudio(data.delta);
        } else if (data.type === 'response.done') {
          // One TTS response finished; queue will drain naturally
        } else if (data.type === 'error') {
          console.error('TTS error:', data.error);
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onerror = () => {
      console.error('TTS WebSocket error');
    };

    ws.onclose = () => {
      sessionReadyRef.current = false;
    };
  }, [options.wsEndpoint, enqueueAudio]);

  /** Disconnect from the TTS WebSocket */
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    sessionReadyRef.current = false;
  }, []);

  /** Send a sentence to TTS for synthesis */
  const sendSentence = useCallback((text: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || !text.trim()) return;

    ws.send(JSON.stringify({
      event_id: `tts_${Date.now()}`,
      type: 'input_text_buffer.append',
      text: text,
    }));

    ws.send(JSON.stringify({
      event_id: `tts_commit_${Date.now()}`,
      type: 'input_text_buffer.commit',
    }));
  }, []);

  /**
   * Feed a streaming text chunk from the AI response.
   * Just accumulates text - TTS service handles sentence splitting.
   */
  const onStreamChunk = useCallback((chunk: string) => {
    if (!enabledRef.current) return;
    // 只累积，不分句，让 TTS 服务自己智能断句
    sentenceBufferRef.current += chunk;
  }, []);

  /** Flush any remaining text in the sentence buffer */
  const onStreamEnd = useCallback(() => {
    if (!enabledRef.current) return;

    if (sentenceBufferRef.current.trim()) {
      sendSentence(sentenceBufferRef.current);
      sentenceBufferRef.current = '';
    }
  }, [sendSentence]);

  /** Stop all playback immediately */
  const stop = useCallback(() => {
    // Stop current audio source
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.stop(); } catch { /* already stopped */ }
      sourceNodeRef.current = null;
    }

    // Clear queue
    audioQueueRef.current = [];
    isPlayingQueueRef.current = false;

    // Clear sentence buffer
    sentenceBufferRef.current = '';

    // Disconnect TTS WebSocket (will reconnect on next use)
    disconnect();

    setIsPlaying(false);
    setPlayingMessageId(null);
  }, [disconnect]);

  /**
   * Replay a specific message.
   * Splits the text into sentences and sends them all to TTS.
   */
  const replay = useCallback((messageId: string, text: string) => {
    if (!text.trim()) return;

    // Stop any current playback
    stop();

    // Connect and wait for session ready, then send
    setPlayingMessageId(messageId);
    connect();

    const sentences = splitIntoSentences(text);

    // Wait a bit for the WebSocket to connect and session to be ready
    const trySend = (attempt = 0) => {
      if (attempt > 20) return; // give up after 2 seconds

      if (wsRef.current?.readyState === WebSocket.OPEN && sessionReadyRef.current) {
        for (const sentence of sentences) {
          sendSentence(sentence);
        }
      } else {
        setTimeout(() => trySend(attempt + 1), 100);
      }
    };

    trySend();
  }, [stop, connect, sendSentence]);

  /**
   * Start streaming TTS for a new AI response.
   * Call this when the AI starts generating a response.
   */
  const startStreaming = useCallback((messageId: string) => {
    if (!enabledRef.current) return;

    stop();
    setPlayingMessageId(messageId);
    sentenceBufferRef.current = '';
    connect();
  }, [stop, connect]);

  return {
    isPlaying,
    playingMessageId,
    connect,
    disconnect,
    startStreaming,
    onStreamChunk,
    onStreamEnd,
    stop,
    replay,
  };
}

// Re-export for backward compatibility
export { useTtsPlayer as useAudioOutput };
