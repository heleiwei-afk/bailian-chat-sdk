import React from 'react';
import { useChatContext } from '../context';

interface AudioOutputButtonProps {
  text: string;
  messageId: string;
}

/** Small speaker icon for the message action bar */
function SpeakerIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

/** Small pause icon */
function PauseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </svg>
  );
}

export function AudioOutputButton({ text, messageId }: AudioOutputButtonProps) {
  const { ttsPlayer } = useChatContext();

  const isThisPlaying = ttsPlayer.isPlaying && ttsPlayer.playingMessageId === messageId;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation(); // Don't trigger message list click-to-stop
    if (isThisPlaying) {
      ttsPlayer.stop();
    } else {
      ttsPlayer.replay(messageId, text);
    }
  };

  return (
    <button
      className={`bl-action-btn bl-audio-output-btn ${isThisPlaying ? 'bl-tts-playing' : ''}`}
      onClick={handleToggle}
      title={isThisPlaying ? '停止播放' : '朗读'}
      type="button"
    >
      {isThisPlaying ? <PauseIcon /> : <SpeakerIcon />}
    </button>
  );
}
