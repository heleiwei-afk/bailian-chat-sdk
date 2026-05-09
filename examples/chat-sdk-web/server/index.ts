import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';
import { createQwenAsrProxy } from './websocket/qwenAsrProxy';
import { createTtsProxy } from './websocket/ttsProxy';
import { handleUploadUrl } from './api/upload';
import { config } from './config';

const app = express();

app.use(cors());
app.use(express.json());

// REST API
app.get('/api/upload-url', handleUploadUrl);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ttsProvider: config.tts.provider });
});

// Create HTTP server
const server = http.createServer(app);

// WebSocket servers (noServer mode for multiple paths)
const asrWss = new WebSocketServer({ noServer: true });
const ttsWss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url!, `http://${request.headers.host}`).pathname;

  if (pathname === '/ws/asr') {
    asrWss.handleUpgrade(request, socket, head, (ws) => {
      asrWss.emit('connection', ws, request);
    });
  } else if (pathname === '/ws/tts') {
    ttsWss.handleUpgrade(request, socket, head, (ws) => {
      ttsWss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

asrWss.on('connection', (ws: WebSocket) => {
  console.log('ASR client connected');
  createQwenAsrProxy(ws);
});

ttsWss.on('connection', (ws: WebSocket) => {
  console.log('TTS client connected');
  createTtsProxy(ws);
});

server.listen(config.server.port, () => {
  console.log(`Server running on http://localhost:${config.server.port}`);
  console.log(`ASR WebSocket: ws://localhost:${config.server.port}/ws/asr`);
  console.log(`TTS WebSocket: ws://localhost:${config.server.port}/ws/tts`);
  console.log(`TTS Provider: ${config.tts.provider}`);
});
