import { APIResource } from '../resource';
import { Speech } from './speech';
import { Transcriptions } from './transcriptions';

export class Audio extends APIResource {
  /** 语音合成 TTS */
  speech: Speech = new Speech(this._client);
  /** 语音识别 ASR */
  transcriptions: Transcriptions = new Transcriptions(this._client);
}

export * from './types';
export { Speech } from './speech';
export { Transcriptions } from './transcriptions';
