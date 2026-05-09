import React from 'react';
import { useChatContext } from '../context';
import { getI18n } from '../i18n';

export function ThemeToggleButton() {
  const { currentTheme, setTheme, language } = useChatContext();
  const i18n = getI18n(language);

  const handleToggle = () => {
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <button
      className="bl-header-btn bl-theme-toggle"
      onClick={handleToggle}
      title={currentTheme === 'light' ? '切换到暗色' : '切换到亮色'}
      type="button"
    >
      {currentTheme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}
