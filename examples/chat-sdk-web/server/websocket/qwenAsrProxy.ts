import WebSocket from 'ws';
import { config } from '../config';

export function createQwenAsrProxy(clientWs: WebSocket) {
  const qwenWsUrl = `${config.qwen.wsUrl}?model=${config.qwen.model}`;
  
  console.log('[Qwen ASR] Connecting to:', qwenWsUrl);
  
  const qwenWs = new WebSocket(qwenWsUrl, {
    headers: {
      'Authorization': `Bearer ${config.qwen.apiKey}`,
      'OpenAI-Beta': 'realtime=v1',
    }
  });

  qwenWs.on('open', () => {
    console.log('[Qwen ASR] Connected at:', new Date().toISOString());
    
    // Send session.update to configure ASR
    const sessionUpdate = {
      event_id: 'event_123',
      type: 'session.update',
      session: {
        modalities: ['text'],
        input_audio_format: 'pcm',
        sample_rate: 16000,
        input_audio_transcription: {
          language: 'zh',
        },
        turn_detection: {
          type: 'server_vad',
          threshold: 0.0,
          silence_duration_ms: 400,
        }
      }
    };
    
    qwenWs.send(JSON.stringify(sessionUpdate));
    console.log('[Qwen ASR] Sent session.update at:', new Date().toISOString());
  });

  // Client → Qwen
  clientWs.on('message', (data) => {
    const msgStr = data.toString();
    console.log('[Qwen ASR] Client sent data, length:', msgStr.length);
    
    if (qwenWs.readyState === WebSocket.OPEN) {
      qwenWs.send(msgStr);
      console.log('[Qwen ASR] Forwarded to Qwen');
    } else {
      console.log('[Qwen ASR] Qwen WS not open, state:', qwenWs.readyState);
    }
  });

  // Qwen → Client
  qwenWs.on('message', (data) => {
    const msgStr = data.toString();
    console.log('[Qwen ASR] Received at:', new Date().toISOString());
    console.log('[Qwen ASR] Message:', msgStr.substring(0, 200));
    
    // 检测 session.updated，通知前端可以开始录音
    try {
      const parsed = JSON.parse(msgStr);
      if (parsed.type === 'session.updated') {
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(JSON.stringify({ type: 'session.ready' }));
          console.log('[Qwen ASR] Sent session.ready to client');
        }
      }
    } catch {}
    
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(msgStr);
    }
  });

  // Error handling
  qwenWs.on('error', (err) => {
    console.error('[Qwen ASR] WebSocket error at:', new Date().toISOString());
    console.error('[Qwen ASR] Error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ 
        type: 'error', 
        error: err.message 
      }));
    }
  });

  // Connection close
  qwenWs.on('close', (code, reason) => {
    console.log('[Qwen ASR] WebSocket closed at:', new Date().toISOString());
    console.log('[Qwen ASR] Close code:', code);
    console.log('[Qwen ASR] Close reason:', reason.toString());
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });

  clientWs.on('close', () => {
    console.log('[Qwen ASR] Client WebSocket closed at:', new Date().toISOString());
    if (qwenWs.readyState === WebSocket.OPEN) {
      qwenWs.close();
    }
  });

  clientWs.on('error', (err) => {
    console.error('[Qwen ASR] Client WebSocket error:', err);
  });
}
