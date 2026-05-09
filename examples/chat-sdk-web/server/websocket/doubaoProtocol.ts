/**
 * 豆包 TTS WebSocket 二进制协议工具
 */

/**
 * 构造二进制帧
 * 
 * 帧结构：
 * [4 bytes Header] + [4 bytes Event] + [SessionID (可选)] + [4 bytes PayloadSize] + [Payload]
 */
export function buildBinaryFrame(
  messageType: number,
  flags: number,
  event: number,
  payload: object | string,
  sessionId?: string
): Buffer {
  // 1. Header (4 bytes)
  const header = Buffer.alloc(4);
  header[0] = 0x11;
  const actualFlags = sessionId ? (flags | 0x8) : flags;
  header[1] = (messageType << 4) | actualFlags;
  header[2] = 0x10;  // JSON + No compression
  header[3] = 0x00;

  // 2. Event number (4 bytes, big-endian)
  const eventBuf = Buffer.alloc(4);
  eventBuf.writeUInt32BE(event, 0);

  // 3. Session ID: [4 bytes size] + [N bytes string]
  let sessionIdBuf = Buffer.alloc(0);
  if (sessionId) {
    const sessionIdBytes = Buffer.from(sessionId, 'utf8');
    const sessionIdSizeBuf = Buffer.alloc(4);
    sessionIdSizeBuf.writeUInt32BE(sessionIdBytes.length, 0);
    sessionIdBuf = Buffer.concat([sessionIdSizeBuf, sessionIdBytes]);
  }

  // 4. Payload
  const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const payloadBuf = Buffer.from(payloadStr, 'utf8');

  // 5. Payload Size (4 bytes)
  const payloadSizeBuf = Buffer.alloc(4);
  payloadSizeBuf.writeUInt32BE(payloadBuf.length, 0);

  // 6. 拼接：Header + Event + SessionID + PayloadSize + Payload
  return Buffer.concat([header, eventBuf, sessionIdBuf, payloadSizeBuf, payloadBuf]);
}

/**
 * 解析二进制响应帧
 */
export function parseBinaryFrame(data: Buffer) {
  const protocolVersion = (data[0] >> 4) & 0x0F;
  const messageType = (data[1] >> 4) & 0x0F;
  const flags = data[1] & 0x0F;
  const serialization = (data[2] >> 4) & 0x0F;
  const compression = data[2] & 0x0F;

  let offset = 4;
  let event = null;
  let sessionId = null;

  // Error frame (Message type = 0xF)
  if (messageType === 0xF) {
    const errorCode = data.readUInt32BE(offset);
    offset += 4;
    if (offset + 4 <= data.length) {
      const payloadSize = data.readUInt32BE(offset);
      offset += 4;
      const payload = data.slice(offset, offset + payloadSize);
      return { protocolVersion, messageType, event: null, sessionId: null, serialization, compression, payload, errorCode };
    }
    return { protocolVersion, messageType, event: null, sessionId: null, serialization, compression, payload: data.slice(offset), errorCode };
  }

  // Event number
  if (flags & 0x4) {
    event = data.readUInt32BE(offset);
    offset += 4;
  }

  // 服务端响应帧 (0x9 Full-server response, 0xB Audio-only response)
  // 总是包含 Session ID，不管 flags 是否有 0x8
  if (messageType === 0x9 || messageType === 0xB) {
    if (offset + 4 <= data.length) {
      const sessionIdSize = data.readUInt32BE(offset);
      offset += 4;
      if (offset + sessionIdSize <= data.length) {
        sessionId = data.slice(offset, offset + sessionIdSize).toString('utf8');
        offset += sessionIdSize;
      }
    }
  }
  // 客户端请求帧，只在 flags & 0x8 时有 Session ID
  else if (flags & 0x8) {
    if (offset + 4 <= data.length) {
      const sessionIdSize = data.readUInt32BE(offset);
      offset += 4;
      if (offset + sessionIdSize <= data.length) {
        sessionId = data.slice(offset, offset + sessionIdSize).toString('utf8');
        offset += sessionIdSize;
      }
    }
  }

  // Audio-only response (0xB, serialization=0x0 Raw)
  // 剩余全部是音频数据，不需要 Payload Size
  if (messageType === 0xB && serialization === 0x0) {
    const payload = data.slice(offset);
    return { protocolVersion, messageType, event, sessionId, serialization, compression, payload, errorCode: null };
  }

  // JSON response (0x9) 或其他：有 Payload Size
  let payload = Buffer.alloc(0);
  if (offset + 4 <= data.length) {
    const payloadSize = data.readUInt32BE(offset);
    offset += 4;
    payload = data.slice(offset, offset + payloadSize);
  } else {
    payload = data.slice(offset);
  }

  return { protocolVersion, messageType, event, sessionId, serialization, compression, payload, errorCode: null };
}

/**
 * 构造 StartSession 帧 (Event 100)
 */
export function buildStartSessionFrame(
  voice: string,
  format: string,
  sampleRate: number,
  sessionId: string
): Buffer {
  const payload = {
    user: { uid: 'chat_user' },
    req_params: {
      speaker: voice,
      audio_params: {
        format: format,
        sample_rate: sampleRate,
      },
    },
  };
  return buildBinaryFrame(0x1, 0x4, 100, payload, sessionId);
}

/**
 * 构造 TaskRequest 帧 (Event 200)
 */
export function buildTaskRequestFrame(text: string, sessionId: string): Buffer {
  const payload = {
    req_params: {
      text: text,
    },
  };
  return buildBinaryFrame(0x1, 0x4, 200, payload, sessionId);
}

/**
 * 构造 FinishSession 帧 (Event 102)
 */
export function buildFinishSessionFrame(sessionId: string): Buffer {
  return buildBinaryFrame(0x1, 0x4, 102, {}, sessionId);
}
