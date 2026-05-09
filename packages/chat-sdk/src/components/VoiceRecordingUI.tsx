import React, { useState } from 'react';
import { useChatContext } from '../context';
import { useAudioInput } from '../hooks/useAudioInput';
import { WaveformAnimation } from './WaveformAnimation';
import { getI18n } from '../i18n';

interface VoiceRecordingUIProps {
  onModeSwitch: () => void;
}

export function VoiceRecordingUI({ onModeSwitch }: VoiceRecordingUIProps) {
  const { ui, language, store, ttsPlayer } = useChatContext();
  const i18n = getI18n(language);
  const [error, setError] = useState<string | null>(null);

  const { isRecording, realtimeText, startRecording, stopRecording, cancelRecording } = useAudioInput({
    wsEndpoint: ui.input?.audioConfig?.wsEndpoint,
    uploadEndpoint: ui.input?.audioConfig?.uploadEndpoint,
    onRealtimeText: (text) => {
      // 实时文字更新到 store，显示在对话区的思考块中
      store.setAsrText(text);
    },
    onAsrStart: () => {
      // isAsrActive 已在按钮点击中设置
      setError(null);
    },
    onResult: (text) => {
      // 录音结束时的最终文字（不自动发送，等用户确认）
    },
    onError: (err) => {
      setError(err.message);
      store.setAsrActive(false);
      store.setAsrText('');
      console.error('Audio input error:', err);
    },
  });

  const handleSend = () => {
    const text = store.asrText.trim();
    stopRecording();
    
    if (text) {
      store.sendMessage(text);
    }
    
    store.setAsrText('');
    store.setAsrActive(false);
  };

  const handleCancel = () => {
    cancelRecording();
    
    // 撤销：清除 ASR 状态
    store.setAsrText('');
    store.setAsrActive(false);
    setError(null);
  };

  return (
    <div className="bl-voice-recording-container">
      {error && (
        <div className="bl-voice-error">
          {error}
        </div>
      )}
      
      {!isRecording ? (
        <button 
          className="bl-voice-start-btn"
          onClick={() => {
            ttsPlayer.stop();           // 打断 TTS 播放
            store.setAsrActive(true);   // 显示思考块
            store.setAsrText('');
            startRecording();
          }}
          type="button"
        >
          🎤 点击开始录音
        </button>
      ) : (
        <div className="bl-voice-recording-ui">
          <div className="bl-recording-status">
            <span className="bl-recording-indicator">🔴</span>
            <span>录音中...</span>
          </div>
          <WaveformAnimation />
          <div className="bl-recording-actions">
            <button 
              className="bl-recording-cancel-btn"
              onClick={handleCancel}
              type="button"
            >
              ✕ 取消
            </button>
            <button 
              className="bl-recording-send-btn"
              onClick={handleSend}
              type="button"
            >
              ✓ 发送
            </button>
          </div>
        </div>
      )}
      <button
        className="bl-mode-toggle-btn"
        onClick={onModeSwitch}
        title="切换到文字输入"
        type="button"
      >
        ⌨️
      </button>
    </div>
  );
}
