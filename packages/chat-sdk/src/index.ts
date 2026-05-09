// Main exports
export { ChatFramework } from './components/ChatFramework';
export { ChatSlot } from './components/ChatSlot';
export { FollowUpSuggestions } from './components/FollowUpSuggestions';
export { ImagePreview } from './components/ImagePreview';
export { VoiceRecordingUI } from './components/VoiceRecordingUI';
export { InputModeToggle } from './components/InputModeToggle';
export { WaveformAnimation } from './components/WaveformAnimation';

// Types
export type {
  ChatFrameworkProps,
  UIConfig,
  EventCallbacks,
  Message,
  Attachment,
  Theme,
} from './types';
export { Language } from './types';

// Context
export { useChatContext } from './context';

// Hooks
export { useChat } from './hooks/useChat';
export { useTheme } from './hooks/useTheme';
export { useAudioInput } from './hooks/useAudioInput';
export { useAudioOutput } from './hooks/useAudioOutput';
export { useFileUpload } from './hooks/useFileUpload';
