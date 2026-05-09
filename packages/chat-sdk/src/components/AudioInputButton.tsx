import React from 'react';
import { useChatContext } from '../context';
import { useAudioInput } from '../hooks/useAudioInput';
import { getI18n } from '../i18n';

interface AudioInputButtonProps {
  onTranscript?: (text: string) => void;
}

export function AudioInputButton({ onTranscript }: AudioInputButtonProps) {
  const { store, language } = useChatContext();
  const i18n = getI18n(language);

  const { isRecording, startRecording, stopRecording } = useAudioInput({
    client: store.client,
    onResult: (text) => {
      onTranscript?.(text);
    },
    onError: (err) => console.error('Audio input error:', err),
  });

  const handleToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <button
      className={`bl-audio-btn ${isRecording ? 'bl-audio-recording' : ''}`}
      onClick={handleToggle}
      title={isRecording ? i18n.audioStop : i18n.audioStart}
      type="button"
    >
      {isRecording ? '⏹' : '🎤'}
    </button>
  );
}
