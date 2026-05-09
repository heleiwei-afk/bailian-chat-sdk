import React from 'react';
import { useChatContext } from '../context';
import { getI18n } from '../i18n';

export function Footer() {
  const { ui, language } = useChatContext();
  const i18n = getI18n(language);

  return (
    <div className="bl-footer">
      <span className="bl-footer-text">
        {ui.footer?.expressionText || i18n.poweredBy}
      </span>
    </div>
  );
}
