import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useChatContext } from '../context';
import { useFileUpload } from '../hooks/useFileUpload';
import { VoiceRecordingUI } from './VoiceRecordingUI';
import { InputModeToggle } from './InputModeToggle';
import { getI18n } from '../i18n';

type InputMode = 'voice' | 'text';

export function InputArea() {
  const { ui, language, store } = useChatContext();
  const i18n = getI18n(language);
  const [input, setInput] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>(
    ui.input?.isNeedAudio === false ? 'text' : 'voice'
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    attachments,
    isDragging,
    openFilePicker,
    removeAttachment,
    clearAttachments,
    handleDrop,
    handleDragOver,
    handleDragLeave,
  } = useFileUpload({
    client: store.client,
    onError: (err) => console.error('File upload error:', err),
  });

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || store.isLoading) return;
    store.sendMessage(text, attachments.length > 0 ? attachments : undefined);
    setInput('');
    clearAttachments();
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [input, store, attachments, clearAttachments]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handleAudioTranscript = useCallback((text: string) => {
    setInput(prev => prev + (prev ? ' ' : '') + text);
    setInputMode('text');
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  }, [input]);

  if (ui.isReadonly) return null;

  return (
    <div
      className={`bl-input-area ${isDragging ? 'bl-input-dragging' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {isDragging && (
        <div className="bl-drop-overlay">
          <span>{i18n.upload}</span>
        </div>
      )}
      {attachments.length > 0 && (
        <div className="bl-attachments-preview">
          {attachments.map(att => (
            <div key={att.id} className="bl-attachment-item">
              {att.type === 'image' && att.url ? (
                <img src={att.url} alt={att.name} className="bl-attachment-thumb" />
              ) : (
                <span className="bl-attachment-name">{att.name}</span>
              )}
              <button
                className="bl-attachment-remove"
                onClick={() => removeAttachment(att.id)}
                type="button"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {ui.renderSlots?.renderInputTop?.()}
      <div className="bl-input-row">
        {ui.uploadBtn?.isNeed !== false && (
          <button
            className="bl-input-btn bl-upload-btn"
            onClick={openFilePicker}
            title={i18n.upload}
            type="button"
            aria-label={i18n.upload}
          >
            📎
          </button>
        )}
        {ui.input?.isNeedAudio !== false && inputMode === 'voice' ? (
          <VoiceRecordingUI 
            onModeSwitch={() => setInputMode('text')}
          />
        ) : (
          <>
            {ui.input?.isNeedAudio !== false && (
              <InputModeToggle 
                mode={inputMode}
                onToggle={() => setInputMode('voice')}
              />
            )}
            <textarea
              ref={textareaRef}
              className="bl-input-textarea"
              placeholder={ui.input?.placeholder || i18n.inputPlaceholder}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={store.isLoading}
              rows={1}
              aria-label={i18n.inputPlaceholder}
            />
          </>
        )}
        {store.isLoading ? (
          <button
            className="bl-input-btn bl-stop-btn"
            onClick={store.cancel}
            title={i18n.stop}
            type="button"
            aria-label={i18n.stop}
          >
            ⏹
          </button>
        ) : (
          inputMode === 'text' && ui.input?.isNeedSendButton !== false && (
            <button
              className="bl-input-btn bl-send-btn"
              onClick={handleSend}
              disabled={!input.trim()}
              title={i18n.send}
              type="button"
              aria-label={i18n.send}
            >
              ➤
            </button>
          )
        )}
      </div>
    </div>
  );
}
