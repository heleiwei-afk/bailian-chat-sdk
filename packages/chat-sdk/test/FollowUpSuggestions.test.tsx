import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { FollowUpSuggestions } from '../src/components/FollowUpSuggestions';
import { ChatContext } from '../src/context';
import { Language } from '../src/types';
import type { ChatContextValue } from '../src/context';

const mockContext: ChatContextValue = {
  appId: 'test-app',
  ui: {
    isReadonly: false,
    layout: 'pc',
    theme: 'light',
  },
  eventCallbacks: {},
  language: Language.ZH,
  currentTheme: 'light',
  setTheme: () => {},
  store: {
    messages: [],
    isLoading: false,
    sendMessage: async () => {},
    clearMessages: () => {},
    clearContext: () => {},
    cancel: () => {},
    client: {},
  },
};

describe('FollowUpSuggestions', () => {
  it('should render suggestions', () => {
    const suggestions = ['问题1', '问题2', '问题3'];
    
    render(
      <ChatContext.Provider value={mockContext}>
        <FollowUpSuggestions suggestions={suggestions} />
      </ChatContext.Provider>
    );
    
    expect(screen.getByText('问题1')).toBeInTheDocument();
    expect(screen.getByText('问题2')).toBeInTheDocument();
    expect(screen.getByText('问题3')).toBeInTheDocument();
  });

  it('should not render when suggestions is empty', () => {
    const { container } = render(
      <ChatContext.Provider value={mockContext}>
        <FollowUpSuggestions suggestions={[]} />
      </ChatContext.Provider>
    );
    
    expect(container.firstChild).toBeNull();
  });
});
