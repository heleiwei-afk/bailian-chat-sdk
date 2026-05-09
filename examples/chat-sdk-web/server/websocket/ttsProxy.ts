import WebSocket from 'ws';
import { randomUUID } from 'crypto';
import { config } from '../config';
import {
  buildStartSessionFrame,
  buildTaskRequestFrame,
  buildFinishSessionFrame,
  parseBinaryFrame,
} from './doubaoProtocol';

/**
 * Unified TTS proxy - routes to the configured provider
 */
export function createTtsProxy(clientWs: WebSocket) {
  const provider = config.tts.provider;
  console.log(`TTS provider: ${provider}`);

  if (provider === 'qwen') {
    createQwenTtsProxy(clientWs);
  } else if (provider === 'doubao') {
    createDoubaoTtsProxy(clientWs);
  } else {
    console.error(`Unknown TTS provider: ${provider}`);
    clientWs.send(JSON.stringify({ type: 'error', error: `Unknown provider: ${provider}` }));
    clientWs.close();
  }
}

// ============================================================
// Qwen TTS Implementation
// ============================================================

function createQwenTtsProxy(clientWs: WebSocket) {
  const { apiKey, model, voice, wsUrl } = config.tts.qwen;
  const qwenWsUrl = `${wsUrl}?model=${model}`;

  console.log('Connecting to Qwen TTS:', qwenWsUrl);

  const qwenWs = new WebSocket(qwenWsUrl, {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  });

  qwenWs.on('open', () => {
    console.log('Connected to Qwen TTS');
    const sessionUpdate = {
      event_id: 'tts_session_init',
      type: 'session.update',
      session: {
        modalities: ['audio'],
        voice: voice,
        output_audio_format: 'pcm',
        sample_rate: 24000,
        mode: 'commit',
      },
    };
    qwenWs.send(JSON.stringify(sessionUpdate));
  });

  clientWs.on('message', (data: WebSocket.Data) => {
    if (qwenWs.readyState === WebSocket.OPEN) {
      qwenWs.send(data.toString());
    }
  });

  qwenWs.on('message', (data: WebSocket.Data) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      const msg = data.toString();
      try {
        const parsed = JSON.parse(msg);
        if (parsed.type === 'session.updated') {
          clientWs.send(JSON.stringify({ type: 'session.ready' }));
        }
      } catch { /* not JSON */ }
      clientWs.send(msg);
    }
  });

  qwenWs.on('error', (err: Error) => {
    console.error('Qwen TTS error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'error', error: err.message }));
    }
  });

  qwenWs.on('close', () => {
    if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
  });

  clientWs.on('close', () => {
    if (qwenWs.readyState === WebSocket.OPEN) qwenWs.close();
  });
}

// ============================================================
// Doubao (豆包) TTS Implementation
// ============================================================

function createDoubaoTtsProxy(clientWs: WebSocket) {
  const { apiKey, resourceId, voice, wsUrl } = config.tts.doubao;

  // 生成 Session ID
  const sessionId = randomUUID();
  console.log('[Doubao] Session ID:', sessionId);
  console.log('Connecting to Doubao TTS:', wsUrl);

  const doubaoWs = new WebSocket(wsUrl, {
    headers: {
      'X-Api-Key': apiKey,
      'X-Api-Resource-Id': resourceId,
    },
  });

  let sessionReady = false;
  let textBuffer = '';  // 累积文本

  doubaoWs.on('open', () => {
    console.log('[Doubao] Connected');
    
    // 发送 StartSession (Event 100)
    const frame = buildStartSessionFrame(voice, 'mp3', 24000, sessionId);
    doubaoWs.send(frame);
    console.log('[Doubao] Sent StartSession');
  });

  // 处理豆包响应
  doubaoWs.on('message', (data: WebSocket.Data) => {
    if (clientWs.readyState !== WebSocket.OPEN) return;
    if (!Buffer.isBuffer(data)) return;

    const frame = parseBinaryFrame(data);
    console.log('[Doubao] Event:', frame.event, 'Payload length:', frame.payload.length);

    switch (frame.event) {
      case 150: // SessionStarted
        console.log('[Doubao] Session started');
        sessionReady = true;
        clientWs.send(JSON.stringify({ type: 'session.ready' }));
        break;

      case 350: // TTSSentenceStart
        console.log('[Doubao] Sentence start');
        break;

      case 352: // TTSResponse (音频数据)
        handleAudioResponse(frame, clientWs);
        break;

      case 351: // TTSSentenceEnd
        console.log('[Doubao] Sentence end');
        clientWs.send(JSON.stringify({ type: 'response.done' }));
        break;

      case 152: // SessionFinished
        console.log('[Doubao] Session finished');
        break;

      case 153: // SessionFailed
        console.error('[Doubao] Session failed');
        try {
          const errorMsg = frame.payload.toString('utf8');
          console.error('[Doubao] Error:', errorMsg);
          clientWs.send(JSON.stringify({ type: 'error', error: errorMsg }));
        } catch (err) {
          console.error('[Doubao] Parse error failed:', err);
        }
        break;

      default:
        if (frame.event !== null) {
          console.log('[Doubao] Unknown event:', frame.event);
        }
        break;
    }
  });

  // 处理客户端消息
  clientWs.on('message', (data: WebSocket.Data) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.type === 'input_text_buffer.append' && msg.text) {
        // 累积文本，不立即发送
        textBuffer += msg.text;
      }

      if (msg.type === 'input_text_buffer.commit') {
        // 收到 commit，发送完整文本给豆包
        if (sessionReady && textBuffer.trim()) {
          const frame = buildTaskRequestFrame(textBuffer, sessionId);
          doubaoWs.send(frame);
          console.log('[Doubao] Sent TaskRequest, text length:', textBuffer.length);
          textBuffer = '';
        }
      }
    } catch (err) {
      console.error('[Doubao] Parse client message error:', err);
    }
  });

  doubaoWs.on('error', (err: Error) => {
    console.error('[Doubao] WebSocket error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'error', error: err.message }));
    }
  });

  doubaoWs.on('close', (code: number, reason: Buffer) => {
    console.log('[Doubao] WebSocket closed:', code, reason.toString());
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });

  clientWs.on('close', () => {
    console.log('[Doubao] Client closed');
    textBuffer = '';
    if (doubaoWs.readyState === WebSocket.OPEN) {
      const frame = buildFinishSessionFrame(sessionId);
      doubaoWs.send(frame);
      doubaoWs.close();
    }
  });
}

/**
 * 处理音频响应
 */
function handleAudioResponse(frame: ReturnType<typeof parseBinaryFrame>, clientWs: WebSocket) {
  if (frame.serialization === 0x0) {
    // Raw binary audio
    const base64Audio = frame.payload.toString('base64');
    clientWs.send(JSON.stringify({
      type: 'response.audio.delta',
      delta: base64Audio,
    }));
    console.log('[Doubao] Sent audio, size:', frame.payload.length);
  } else if (frame.serialization === 0x1) {
    // JSON with audio
    try {
      const json = JSON.parse(frame.payload.toString('utf8'));
      if (json.data) {
        clientWs.send(JSON.stringify({
          type: 'response.audio.delta',
          delta: json.data,
        }));
        console.log('[Doubao] Sent audio from JSON');
      }
    } catch (err) {
      console.error('[Doubao] Parse JSON audio error:', err);
    }
  }
}
