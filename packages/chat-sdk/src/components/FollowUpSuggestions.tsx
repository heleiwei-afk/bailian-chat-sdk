import React from 'react';
import { useChatContext } from '../context';
import { getI18n } from '../i18n';

interface FollowUpSuggestionsProps {
  suggestions: string[];
}

export function FollowUpSuggestions({ suggestions }: FollowUpSuggestionsProps) {
  const { store, language } = useChatContext();
  const i18n = getI18n(language);

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="bl-followup-suggestions">
      <div className="bl-followup-title">{i18n.followUp}</div>
      <div className="bl-followup-list">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            className="bl-followup-item"
            onClick={() => store.sendMessage(suggestion)}
            type="button"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
