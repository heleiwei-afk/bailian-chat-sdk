import dotenv from 'dotenv';
dotenv.config();

export const config = {
  qwen: {
    apiKey: process.env.ASR_QWEN_API_KEY || '',
    model: 'qwen3-asr-flash-realtime',
    wsUrl: 'wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
  },
  tts: {
    provider: (process.env.TTS_PROVIDER || 'doubao') as 'qwen' | 'doubao',

    qwen: {
      apiKey: process.env.ASR_QWEN_API_KEY || '',
      model: 'qwen3-tts-instruct-flash-realtime',
      voice: 'Elias',
      wsUrl: 'wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
    },

    doubao: {
      apiKey: process.env.DOUBAO_TTS_API_KEY || '',
      resourceId: process.env.DOUBAO_TTS_RESOURCE_ID || 'seed-tts-2.0',
      voice: process.env.DOUBAO_TTS_VOICE || 'zh_female_vv_uranus_bigtts',
      wsUrl: 'wss://openspeech.bytedance.com/api/v3/tts/bidirection',
    },
  },
  oss: {
    region: process.env.OSS_REGION || 'oss-cn-beijing',
    bucket: process.env.OSS_BUCKET || 'dka-chat-audio-storage',
    accessKeyId: process.env.OSS_ACCESS_KEY_ID || '',
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '',
  },
  server: {
    port: parseInt(process.env.SERVER_PORT || '3001'),
  },
};
