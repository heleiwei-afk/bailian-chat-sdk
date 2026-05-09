import React from 'react';
import { useChatContext } from '../context';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { useVirtualScroll } from '../hooks/useVirtualScroll';
import { MessageBubble } from './MessageBubble';
import { FollowUpSuggestions } from './FollowUpSuggestions';
import { getI18n } from '../i18n';

export function MessageList() {
  const { store, ui, language, ttsPlayer } = useChatContext();
  const i18n = getI18n(language);
  const { containerRef, handleScroll } = useAutoScroll([store.messages]);

  const {
    startIndex,
    endIndex,
    topPadding,
    bottomPadding,
    onScroll: onVirtualScroll,
    isVirtual,
  } = useVirtualScroll({
    itemCount: store.messages.length,
    estimatedItemHeight: 80,
    overscan: 5,
  });

  // 从最后一条 assistant 消息中提取 follow-up 建议
  const lastAssistantMsg = [...store.messages].reverse().find(m => m.role === 'assistant');
  const followUpSuggestions = lastAssistantMsg?.follow_up_suggestions;

  const handleScrollCombined = () => {
    handleScroll();
    if (isVirtual) onVirtualScroll();
  };

  // Click anywhere in the message list to stop TTS playback
  const handleClickToStop = () => {
    if (ttsPlayer.isPlaying) {
      ttsPlayer.stop();
    }
  };

  if (store.messages.length === 0) {
    return (
      <div className="bl-message-list bl-message-list-empty" role="log" aria-label="Chat messages">
        {!store.isAsrActive && (
          <div className="bl-empty-state">{i18n.noMessages}</div>
        )}
        {store.isAsrActive && (
          <div className="bl-asr-thinking-block">
            <div className="bl-asr-thinking-header">
              <span className="bl-asr-thinking-icon">🎤</span>
              <span>语音识别中...</span>
            </div>
            <div className="bl-asr-thinking-text">
              {store.asrText || '请开始说话...'}
            </div>
          </div>
        )}
      </div>
    );
  }

  const visibleMessages = isVirtual
    ? store.messages.slice(startIndex, endIndex + 1)
    : store.messages;

  return (
    <div
      className="bl-message-list"
      ref={containerRef}
      onScroll={handleScrollCombined}
      onClick={handleClickToStop}
      role="log"
      aria-label="Chat messages"
      aria-live="polite"
    >
      {isVirtual && topPadding > 0 && <div style={{ height: topPadding }} />}
      {visibleMessages.map(msg => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {isVirtual && bottomPadding > 0 && <div style={{ height: bottomPadding }} />}
      {store.error && (
        <div style={{ padding: '12px', margin: '12px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: '8px', color: '#cf1322' }}>
          <strong>错误：</strong>{store.error.message}
        </div>
      )}
      {store.isLoading && store.messages[store.messages.length - 1]?.role !== 'assistant' && (
        ui.renderSlots?.renderLoading?.() || (
          <div className="bl-loading-indicator" role="status" aria-label={i18n.thinking}>
            {i18n.thinking}
          </div>
        )
      )}
      {/* ASR 语音识别思考块 */}
      {store.isAsrActive && (
        <div className="bl-asr-thinking-block">
          <div className="bl-asr-thinking-header">
            <span className="bl-asr-thinking-icon">🎤</span>
            <span>语音识别中...</span>
          </div>
          <div className="bl-asr-thinking-text">
            {store.asrText || '请开始说话...'}
          </div>
        </div>
      )}
      {ui.followUp?.isNeed !== false && !store.isLoading && followUpSuggestions && followUpSuggestions.length > 0 && (
        <FollowUpSuggestions suggestions={followUpSuggestions} />
      )}
    </div>
  );
}
