import WebSocket from 'ws';
import { config } from '../config';

export function createQwenTtsProxy(clientWs: WebSocket) {
  const qwenWsUrl = `${config.tts.wsUrl}?model=${config.tts.model}`;

  console.log('Connecting to Qwen TTS:', qwenWsUrl);

  const qwenWs = new WebSocket(qwenWsUrl, {
    headers: {
      'Authorization': `Bearer ${config.tts.apiKey}`,
    },
  });

  qwenWs.on('open', () => {
    console.log('Connected to Qwen TTS');

    // Configure TTS session in commit mode (one commit = one response)
    const sessionUpdate = {
      event_id: 'tts_session_init',
      type: 'session.update',
      session: {
        modalities: ['audio'],
        voice: config.tts.voice,
        output_audio_format: 'pcm',
        sample_rate: 24000,
        mode: 'commit',
      },
    };
    qwenWs.send(JSON.stringify(sessionUpdate));
    console.log('Sent TTS session.update (commit mode)');
  });

  // Client → Qwen TTS
  clientWs.on('message', (data: WebSocket.Data) => {
    if (qwenWs.readyState === WebSocket.OPEN) {
      qwenWs.send(data.toString());
    }
  });

  // Qwen TTS → Client
  qwenWs.on('message', (data: WebSocket.Data) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      const msg = data.toString();

      // Detect session.updated from Qwen, notify client that session is ready
      try {
        const parsed = JSON.parse(msg);
        if (parsed.type === 'session.updated') {
          console.log('Qwen TTS session ready');
          clientWs.send(JSON.stringify({ type: 'session.ready' }));
        }
      } catch {
        // not JSON, forward as-is
      }

      clientWs.send(msg);
    }
  });

  // Error handling
  qwenWs.on('error', (err: Error) => {
    console.error('Qwen TTS WebSocket error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'error', error: err.message }));
    }
  });

  qwenWs.on('close', (code: number, reason: Buffer) => {
    console.log('Qwen TTS WebSocket closed:', code, reason.toString());
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });

  clientWs.on('close', () => {
    console.log('TTS client WebSocket closed');
    if (qwenWs.readyState === WebSocket.OPEN) {
      qwenWs.close();
    }
  });

  clientWs.on('error', (err: Error) => {
    console.error('TTS client WebSocket error:', err.message);
  });
}
