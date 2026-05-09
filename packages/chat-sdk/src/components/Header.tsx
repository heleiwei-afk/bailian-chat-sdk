import React from 'react';
import { useChatContext } from '../context';
import { TtsToggleButton } from './TtsToggleButton';
import { ThemeToggleButton } from './ThemeToggleButton';
import { getI18n } from '../i18n';

export function Header() {
  const { ui, language, store } = useChatContext();
  const i18n = getI18n(language);

  return (
    <div className="bl-header">
      <div className="bl-header-left">
        {ui.header?.icon && <img src={ui.header.icon} alt="" className="bl-header-icon" />}
        <span className="bl-header-title">{ui.header?.title || 'Chat'}</span>
      </div>
      <div className="bl-header-right">
        <TtsToggleButton />
        <ThemeToggleButton />
        {ui.clearMessage?.isNeed !== false && (
          <button
            className="bl-header-btn"
            onClick={store.clearMessages}
            title={i18n.clearMessages}
            type="button"
          >
            🗑️
          </button>
        )}
      </div>
    </div>
  );
}
