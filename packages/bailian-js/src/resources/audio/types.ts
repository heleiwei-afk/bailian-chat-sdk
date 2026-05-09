// ============ TTS 语音合成 ============

export interface SpeechParams {
  /** 模型名称，如 'cosyvoice-v1' */
  model: string;
  /** 要合成的文本 */
  input: string;
  /** 音色，如 'longxiaochun' */
  voice: string;
  /** 输出格式 */
  response_format?: 'mp3' | 'wav' | 'pcm';
  /** 语速，0.5-2.0 */
  speed?: number;
}

// ============ ASR 语音识别 ============

export interface TranscriptionParams {
  /** 模型名称，如 'paraformer-v2' */
  model: string;
  /** 音频文件（File 或 Blob） */
  file: Blob | File;
  /** 语言 */
  language?: string;
  /** 输出格式 */
  response_format?: 'json' | 'text' | 'verbose_json';
}

export interface TranscriptionResponse {
  text: string;
  task?: string;
  language?: string;
  duration?: number;
  segments?: TranscriptionSegment[];
}

export interface TranscriptionSegment {
  id: number;
  start: number;
  end: number;
  text: string;
}
