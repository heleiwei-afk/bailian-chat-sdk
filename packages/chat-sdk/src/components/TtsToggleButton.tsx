import React from 'react';
import { useChatContext } from '../context';

/**
 * Volume-on SVG icon: speaker with sound waves.
 * Rendered in the primary theme color.
 */
function VolumeOnIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

/**
 * Volume-off SVG icon: speaker with X mark.
 * Rendered in a muted gray color.
 */
function VolumeOffIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

/**
 * TTS toggle button for the header bar.
 *
 * - Enabled: blue speaker with sound waves
 * - Disabled: gray speaker with X
 */
export function TtsToggleButton() {
  const { ttsEnabled, setTtsEnabled } = useChatContext();

  return (
    <button
      className={`bl-header-btn bl-tts-toggle ${ttsEnabled ? 'bl-tts-enabled' : 'bl-tts-disabled'}`}
      onClick={() => setTtsEnabled(!ttsEnabled)}
      title={ttsEnabled ? '关闭语音' : '开启语音'}
      aria-label={ttsEnabled ? '关闭语音' : '开启语音'}
      type="button"
    >
      {ttsEnabled ? <VolumeOnIcon /> : <VolumeOffIcon />}
    </button>
  );
}
