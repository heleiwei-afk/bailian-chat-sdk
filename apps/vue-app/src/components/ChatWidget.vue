<template>
  <div ref="chatContainer" class="chat-widget"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { mountReactChat } from './ReactChatBridge';

interface Props {
  appId: string;
  token: string;
  title?: string;
  language?: 'zh' | 'en';
  theme?: 'light' | 'dark' | 'auto';
  debug?: boolean;
  asrWsEndpoint?: string;
  ttsWsEndpoint?: string;
  uploadEndpoint?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '智能助手',
  language: 'zh',
  theme: 'light',
  debug: false,
  asrWsEndpoint: 'ws://localhost:3001/ws/asr',
  ttsWsEndpoint: 'ws://localhost:3001/ws/tts',
  uploadEndpoint: 'http://localhost:3001/api/upload-url',
});

const chatContainer = ref<HTMLElement | null>(null);
let unmountReact: (() => void) | null = null;

onMounted(() => {
  if (chatContainer.value) {
    unmountReact = mountReactChat(chatContainer.value, {
      appId: props.appId,
      token: props.token,
      title: props.title,
      language: props.language,
      theme: props.theme,
      debug: props.debug,
      asrWsEndpoint: props.asrWsEndpoint,
      ttsWsEndpoint: props.ttsWsEndpoint,
      uploadEndpoint: props.uploadEndpoint,
    });
  }
});

onUnmounted(() => {
  unmountReact?.();
});
</script>

<style scoped>
.chat-widget {
  width: 100%;
  height: 100%;
}
</style>
