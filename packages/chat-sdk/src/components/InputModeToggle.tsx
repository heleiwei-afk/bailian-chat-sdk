import React from 'react';

interface InputModeToggleProps {
  mode: 'voice' | 'text';
  onToggle: () => void;
}

export function InputModeToggle({ mode, onToggle }: InputModeToggleProps) {
  return (
    <button
      className="bl-mode-toggle-btn"
      onClick={onToggle}
      title={mode === 'voice' ? '切换到文字输入' : '切换到语音输入'}
      type="button"
    >
      {mode === 'voice' ? '⌨️' : '🎤'}
    </button>
  );
}
