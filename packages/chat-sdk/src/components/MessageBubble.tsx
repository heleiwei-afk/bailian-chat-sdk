import React, { useState, useCallback } from 'react';
import { useChatContext } from '../context';
import { MarkdownRenderer } from '../renderers/MarkdownRenderer';
import { ImageRenderer } from '../renderers/ImageRenderer';
import { FileRenderer } from '../renderers/FileRenderer';
import { ThoughtProcess } from './ThoughtProcess';
import { DocReferences } from './DocReferences';
import { ToolCallDisplay } from './ToolCallDisplay';
import { AudioOutputButton } from './AudioOutputButton';
import { FilePreview } from './FilePreview';
import { getI18n } from '../i18n';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { ui, user, eventCallbacks, language, store } = useChatContext();
  const i18n = getI18n(language);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);

  const isUser = message.role === 'user';
  const avatar = isUser ? user?.avatar : undefined;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }, [message.content]);

  const handleRetry = useCallback(() => {
    if (message.role === 'user') {
      store.sendMessage(message.content, message.attachments);
    }
  }, [message, store]);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
    setEditText(message.content);
  }, [message.content]);

  const handleSaveEdit = useCallback(() => {
    if (editText.trim() && editText !== message.content) {
      store.deleteMessagesFrom(message.id);
      store.sendMessage(editText.trim(), message.attachments);
    }
    setIsEditing(false);
  }, [editText, message, store]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditText(message.content);
  }, [message.content]);

  return (
    <div className={`bl-message-bubble bl-message-${message.role}`}>
      {avatar && <img src={avatar} alt="" className="bl-message-avatar" />}
      <div className="bl-message-content">
        {/* 附件 */}
        {message.attachments?.map(att => (
          <div key={att.id} className="bl-message-attachment">
            {att.type === 'image' && att.url ? (
              <ImageRenderer
                src={att.url}
                alt={att.name}
                onClick={() => eventCallbacks.onImageClick?.(att.url!)}
              />
            ) : att.type === 'file' && att.url ? (
              <div 
                className="bl-file-attachment" 
                onClick={() => setPreviewFile({ url: att.url!, name: att.name, type: '' })}
                style={{ cursor: 'pointer' }}
              >
                <FileRenderer name={att.name} url={att.url} />
              </div>
            ) : null}
          </div>
        ))}

        {/* 文本内容 */}
        {isEditing ? (
          <div className="bl-message-edit">
            <textarea
              className="bl-edit-textarea"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              autoFocus
            />
            <div className="bl-edit-actions">
              <button onClick={handleSaveEdit} type="button">✓</button>
              <button onClick={handleCancelEdit} type="button">✕</button>
            </div>
          </div>
        ) : (
          message.content && (
            <div className="bl-message-text">
              <MarkdownRenderer
                content={message.content}
                onImageClick={eventCallbacks.onImageClick}
              />
            </div>
          )
        )}

        {/* 思考过程 */}
        {message.thoughts && message.thoughts.length > 0 && (
          <ThoughtProcess thoughts={message.thoughts} />
        )}

        {/* 工具调用 */}
        {message.tool_calls && message.tool_calls.length > 0 && (
          <ToolCallDisplay toolCalls={message.tool_calls} />
        )}

        {/* 知识库引用 */}
        {ui.docReferences?.isNeed !== false &&
          message.doc_references &&
          message.doc_references.length > 0 && (
            <DocReferences references={message.doc_references} />
          )}

        {/* 流式指示器 */}
        {message.isStreaming && <span className="bl-streaming-cursor">▋</span>}

        {/* 操作按钮 */}
        {!message.isStreaming && !isEditing && (
          <div className="bl-message-actions">
            {!isUser && (
              <>
                <button
                  className="bl-action-btn"
                  onClick={handleCopy}
                  title={i18n.copy}
                  type="button"
                >
                  {copied ? '✓' : '📋'}
                </button>
                {message.content && <AudioOutputButton text={message.content} messageId={message.id} />}
                <button
                  className={`bl-action-btn ${message.feedback === 'positive' ? 'active' : ''}`}
                  onClick={() => store.setMessageFeedback(message.id, 'positive')}
                  title="点赞"
                  type="button"
                >
                  👍
                </button>
                <button
                  className={`bl-action-btn ${message.feedback === 'negative' ? 'active' : ''}`}
                  onClick={() => store.setMessageFeedback(message.id, 'negative')}
                  title="点踩"
                  type="button"
                >
                  👎
                </button>
              </>
            )}
            {isUser && (
              <>
                <button
                  className="bl-action-btn"
                  onClick={handleEdit}
                  title="编辑"
                  type="button"
                >
                  ✎
                </button>
                <button
                  className="bl-action-btn"
                  onClick={handleRetry}
                  title={i18n.retry}
                  type="button"
                >
                  ↻
                </button>
              </>
            )}
          </div>
        )}
        
        {/* 自定义插槽 */}
        {ui.renderSlots?.renderMessageExtra?.(message)}
      </div>
      
      {/* 文件预览模态框 */}
      {previewFile && (
        <FilePreview
          url={previewFile.url}
          name={previewFile.name}
          type={previewFile.type}
          onClose={() => setPreviewFile(null)}
        />
      )}
    </div>
  );
}
