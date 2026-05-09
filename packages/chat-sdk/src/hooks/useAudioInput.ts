import { useState, useCallback, useRef, useEffect } from 'react';

interface UseAudioInputOptions {
  wsEndpoint?: string;
  uploadEndpoint?: string;
  onResult?: (text: string) => void;
  onError?: (error: Error) => void;
  onRealtimeText?: (text: string) => void;
  onAsrStart?: () => void;
  onAsrEnd?: () => void;
}

export function useAudioInput(options: UseAudioInputOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [realtimeText, setRealtimeText] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const completedTextRef = useRef('');  // 累积已完成的句子

  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  /**
   * 开始音频采集（在 session.ready 后调用）
   */
  const startAudioCapture = useCallback(async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
        }
      });
      streamRef.current = stream;
      console.log('[ASR] Microphone granted');

      // 使用 AudioContext 获取 PCM 16kHz 数据
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        
        const pcmFloat32 = e.inputBuffer.getChannelData(0);
        
        // Float32 → Int16 PCM
        const int16Data = new Int16Array(pcmFloat32.length);
        for (let i = 0; i < pcmFloat32.length; i++) {
          int16Data[i] = Math.max(-32768, Math.min(32767, pcmFloat32[i] * 32768));
        }
        
        // Int16 → base64
        const bytes = new Uint8Array(int16Data.buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        
        // 发送 PCM 数据给 Qwen ASR
        ws.send(JSON.stringify({
          event_id: `audio_${Date.now()}`,
          type: 'input_audio_buffer.append',
          audio: base64
        }));
      };

      // 同时使用 MediaRecorder 保存完整音频（用于 OSS 上传）
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      mediaRecorder.start(100);

      setIsRecording(true);
      console.log('[ASR] Recording started (PCM 16kHz)');
    } catch (err) {
      const error = err as Error;
      let message = '录音失败';
      if (error.name === 'NotFoundError') message = '未找到麦克风设备';
      else if (error.name === 'NotAllowedError') message = '麦克风权限被拒绝';
      else if (error.name === 'NotReadableError') message = '麦克风被其他应用占用';
      options.onError?.(new Error(message));
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      options.onAsrStart?.();  // 立即显示思考块
      completedTextRef.current = '';  // 重置累积文本
      setRealtimeText('');
      
      const wsEndpoint = options.wsEndpoint || 'ws://localhost:3001/ws/asr';
      const ws = new WebSocket(wsEndpoint);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[ASR] WebSocket connected, waiting for session.ready...');
        // 不立即开始录音，等待 session.ready
      };

      ws.onmessage = (event) => {
        try {
          if (typeof event.data !== 'string') return;
          const data = JSON.parse(event.data);
          
          // 等待 session.ready 后开始录音
          if (data.type === 'session.ready') {
            console.log('[ASR] Session ready, starting audio capture');
            startAudioCapture(ws);
            return;
          }
          
          if (data.type === 'conversation.item.input_audio_transcription.text') {
            // 已完成的句子 + 当前正在识别的句子
            const currentText = (data.text || '') + (data.stash || '');
            const fullText = completedTextRef.current + currentText;
            setRealtimeText(fullText);
            options.onRealtimeText?.(fullText);
          } else if (data.type === 'conversation.item.input_audio_transcription.completed') {
            // 当前句子完成，累积到 completedText
            completedTextRef.current += (data.transcript || '');
            setRealtimeText(completedTextRef.current);
            options.onRealtimeText?.(completedTextRef.current);
          } else if (data.type === 'input_audio_buffer.speech_started') {
            console.log('[ASR] Speech started');
          } else if (data.type === 'input_audio_buffer.speech_stopped') {
            console.log('[ASR] Speech stopped');
          } else if (data.type === 'error') {
            options.onError?.(new Error(data.error));
          }
        } catch (err) {
          console.error('[ASR] Parse message error:', err);
        }
      };

      ws.onerror = (error) => {
        console.error('[ASR] WebSocket error:', error);
        options.onError?.(new Error('WebSocket 连接失败'));
      };

      ws.onclose = () => {
        console.log('[ASR] WebSocket closed');
      };
    } catch (err) {
      const error = err as Error;
      let message = '录音失败';
      if (error.name === 'NotFoundError') message = '未找到麦克风设备';
      else if (error.name === 'NotAllowedError') message = '麦克风权限被拒绝';
      else if (error.name === 'NotReadableError') message = '麦克风被其他应用占用';
      options.onError?.(new Error(message));
    }
  }, [options, startAudioCapture]);

  const stopRecording = useCallback(async () => {
    // 停止 AudioContext 处理
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // 停止 MediaRecorder
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    // 停止麦克风
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }

    // 发送 session.finish
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        event_id: 'finish',
        type: 'session.finish'
      }));
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      wsRef.current.close();
    }

    // 上传音频到 OSS
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    try {
      const uploadEndpoint = options.uploadEndpoint || 'http://localhost:3001/api/upload-url';
      const { uploadUrl } = await fetch(uploadEndpoint).then(r => r.json());
      await fetch(uploadUrl, {
        method: 'PUT',
        body: audioBlob,
      });
      console.log('[ASR] Audio uploaded to OSS');
    } catch (err) {
      console.error('[ASR] Upload to OSS failed:', err);
    }

    options.onResult?.(completedTextRef.current);

    setIsRecording(false);
    audioChunksRef.current = [];
    setRealtimeText('');
  }, [options]);

  const cancelRecording = useCallback(() => {
    // 停止 AudioContext
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // 停止 MediaRecorder
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    
    // 停止麦克风
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    
    // 关闭 WebSocket
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    setIsRecording(false);
    audioChunksRef.current = [];
    setRealtimeText('');
    completedTextRef.current = '';
  }, []);

  return { 
    isRecording, 
    realtimeText,
    startRecording, 
    stopRecording, 
    cancelRecording 
  };
}
