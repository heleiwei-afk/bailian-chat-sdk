import React from 'react';
import { useChatContext } from '../context';
import { Header } from './Header';
import { MessageList } from './MessageList';
import { InputArea } from './InputArea';
import { Footer } from './Footer';

interface ChatSlotProps {
  className?: string;
}

export function ChatSlot({ className }: ChatSlotProps) {
  const { ui } = useChatContext();

  return (
    <div className={`bl-chat-slot ${className || ''}`}>
      {ui.header?.isNeed !== false && <Header />}
      <MessageList />
      {ui.input?.isNeed !== false && <InputArea />}
      {ui.footer?.isNeed !== false && <Footer />}
    </div>
  );
}
