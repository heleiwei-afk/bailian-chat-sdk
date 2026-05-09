<template>
  <div class="app">
    <ChatWidget
      :app-id="appId"
      :token="token"
      title="百炼智能体"
      language="zh"
      theme="light"
      :debug="true"
      asr-ws-endpoint="ws://localhost:3001/ws/asr"
      tts-ws-endpoint="ws://localhost:3001/ws/tts"
      upload-endpoint="http://localhost:3001/api/upload-url"
    />
  </div>
</template>

<script setup lang="ts">
import ChatWidget from './components/ChatWidget.vue';

// 配置你的 API Key 和 App ID
const token = import.meta.env.VITE_DASHSCOPE_API_KEY || '';
const appId = '2a14c579fffd491db3bff2bf42826de6';
</script>

<style>
.app {
  height: 100vh;
  width: 100%;
}
</style>
