import { useRef, useEffect } from 'react';
import { create } from 'zustand';
import { BailianAPI, AppEventType } from '@bailian/api';
import type { Thought, DocReference } from '@bailian/api';
import type { Message, Attachment, ChatStore } from '../types';

interface UseChatOptions {
  appId: string;
  token: string | (() => Promise<string> | string);
  baseURL?: string;
  debug?: boolean;
  allowApiKeyInBrowser?: boolean;
  onMessageReceived?: (message: Message) => void;
  onError?: (error: Error) => void;
  onRequiresAction?: (data: any) => void;
  onRefreshToken?: () => Promise<string> | string;
  onStreamStart?: (messageId: string) => void;
  onStreamChunk?: (text: string) => void;
  onStreamEnd?: () => void;
}

function createChatStore(client: BailianAPI, options: UseChatOptions) {
  return create<ChatStore>((set, get) => {
    let abortController: AbortController | null = null;

    return {
      messages: [],
      sessionId: undefined,
      isLoading: false,
      error: undefined,

      // ASR 语音识别状态
      asrText: '',
      isAsrActive: false,
      setAsrText: (text: string) => set({ asrText: text }),
      setAsrActive: (active: boolean) => set({ isAsrActive: active }),

      sendMessage: async (content: string, attachments?: Attachment[]) => {
        if (abortController) {
          abortController.abort();
        }
        abortController = new AbortController();
        const signal = abortController.signal;

        const userMessage: Message = {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          role: 'user',
          content,
          timestamp: Date.now(),
          attachments,
        };

        set(state => ({
          messages: [...state.messages, userMessage],
          isLoading: true,
          error: undefined,
        }));

        const assistantId = `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        let assistantContent = '';
        let thoughts: Thought[] | undefined;
        let docReferences: DocReference[] | undefined;
        let followUpSuggestions: string[] | undefined;

        const attemptSend = async (retryCount = 0): Promise<void> => {
          try {
            const { sessionId } = get();

            const imageList = attachments
              ?.filter(a => a.type === 'image' && a.url)
              .map(a => a.url!);

            const fileList = attachments
              ?.filter(a => a.type === 'file' && a.id)
              .map(a => ({ file_id: a.id }));

            const stream = client.apps.stream({
              app_id: options.appId,
              prompt: content,
              session_id: sessionId,
              image_list: imageList?.length ? imageList : undefined,
              file_list: fileList?.length ? fileList : undefined,
              parameters: { has_thoughts: true },
            }, { signal });

            for await (const event of stream) {
              if (signal.aborted) break;

              if (event.event === AppEventType.RESULT) {
                const { output } = event.data;
                if (output.text) {
                  // 第一次收到文本时，通知 TTS 开始
                  if (assistantContent === '') {
                    options.onStreamStart?.(assistantId);
                  }
                  assistantContent += output.text;
                  options.onStreamChunk?.(output.text);
                }
                if (output.thoughts) thoughts = output.thoughts;
                if (output.doc_references) docReferences = output.doc_references;
                if ((output as any).follow_up_suggestions) {
                  followUpSuggestions = (output as any).follow_up_suggestions;
                }
                if ((output as any).requires_action) {
                  options.onRequiresAction?.((output as any).requires_action);
                }

                const assistantMessage: Message = {
                  id: assistantId,
                  role: 'assistant',
                  content: assistantContent,
                  timestamp: Date.now(),
                  thoughts,
                  doc_references: docReferences,
                  follow_up_suggestions: followUpSuggestions,
                  isStreaming: true,
                };

                set(state => {
                  const msgs = [...state.messages];
                  const existingIdx = msgs.findIndex(m => m.id === assistantId);
                  if (existingIdx >= 0) {
                    msgs[existingIdx] = assistantMessage;
                  } else {
                    msgs.push(assistantMessage);
                  }
                  return {
                    messages: msgs,
                    sessionId: output.session_id || state.sessionId,
                  };
                });
              } else if (event.event === AppEventType.ERROR) {
                const errData = event.data;
                throw new Error(`[${errData.code}] ${errData.message}`);
              }
            }

            set(state => {
              const msgs = state.messages.map(m =>
                m.id === assistantId ? { ...m, isStreaming: false } : m,
              );
              return { messages: msgs, isLoading: false };
            });

            // 通知 TTS 流式结束
            options.onStreamEnd?.();

            const finalMsg = get().messages.find(m => m.id === assistantId);
            if (finalMsg) {
              options.onMessageReceived?.(finalMsg);
            }
          } catch (err: unknown) {
            if (signal.aborted) return;
            
            const error = err instanceof Error ? err : new Error(String(err));
            
            if (retryCount < 2 && !signal.aborted) {
              await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, retryCount)));
              return attemptSend(retryCount + 1);
            }
            
            set({ isLoading: false, error });
            options.onError?.(error);
          } finally {
            if (abortController && !signal.aborted) {
              abortController = null;
            }
          }
        };

        await attemptSend();
      },

      clearMessages: () => {
        if (abortController) abortController.abort();
        set({ messages: [], sessionId: undefined, isLoading: false, error: undefined });
      },

      clearContext: () => {
        if (abortController) abortController.abort();
        set({ sessionId: undefined, isLoading: false });
      },

      cancel: () => {
        if (abortController) {
          abortController.abort();
          abortController = null;
        }
        set(state => {
          const msgs = state.messages.map(m =>
            m.isStreaming ? { ...m, isStreaming: false } : m,
          );
          return { messages: msgs, isLoading: false };
        });
      },

      deleteMessagesFrom: (messageId: string) => {
        set(state => {
          const index = state.messages.findIndex(m => m.id === messageId);
          if (index === -1) return state;
          return { messages: state.messages.slice(0, index) };
        });
      },

      setMessageFeedback: (messageId: string, feedback: 'positive' | 'negative') => {
        set(state => ({
          messages: state.messages.map(m =>
            m.id === messageId ? { ...m, feedback } : m
          ),
        }));
      },
    };
  });
}

export function useChat(options: UseChatOptions): ChatStore & { client: BailianAPI } {
  const storeRef = useRef<ReturnType<typeof createChatStore> | null>(null);
  const clientRef = useRef<BailianAPI | null>(null);

  if (!storeRef.current) {
    const client = new BailianAPI({
      token: options.token,
      baseURL: options.baseURL,
      debug: options.debug,
      allowApiKeyInBrowser: options.allowApiKeyInBrowser ?? false,
      onRefreshToken: options.onRefreshToken,
    });
    clientRef.current = client;
    storeRef.current = createChatStore(client, options);
  }

  // 使用 zustand 的 hook
  const messages = storeRef.current(state => state.messages);
  const sessionId = storeRef.current(state => state.sessionId);
  const isLoading = storeRef.current(state => state.isLoading);
  const error = storeRef.current(state => state.error);
  const asrText = storeRef.current(state => state.asrText);
  const isAsrActive = storeRef.current(state => state.isAsrActive);
  const setAsrText = storeRef.current(state => state.setAsrText);
  const setAsrActive = storeRef.current(state => state.setAsrActive);
  const sendMessage = storeRef.current(state => state.sendMessage);
  const clearMessages = storeRef.current(state => state.clearMessages);
  const clearContext = storeRef.current(state => state.clearContext);
  const cancel = storeRef.current(state => state.cancel);
  const deleteMessagesFrom = storeRef.current(state => state.deleteMessagesFrom);
  const setMessageFeedback = storeRef.current(state => state.setMessageFeedback);

  useEffect(() => {
    return () => {
      storeRef.current?.getState().cancel();
    };
  }, []);

  return {
    messages,
    sessionId,
    isLoading,
    error,
    asrText,
    isAsrActive,
    setAsrText,
    setAsrActive,
    sendMessage,
    clearMessages,
    clearContext,
    cancel,
    deleteMessagesFrom,
    setMessageFeedback,
    client: clientRef.current!,
  };
}
