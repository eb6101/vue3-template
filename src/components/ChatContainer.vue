<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'
import axios from 'axios'

interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  loading?: boolean
}

const messages = ref<ChatMsg[]>([])
const chatRef = ref<HTMLElement>()
const chatUrl = 'http://192.168.3.105:9002/aiContorller/chatflowask';

const onSend = async (text: string) => {
  // 用户消息
  messages.value.push({
    id: Date.now() + '',
    role: 'user',
    content: text,
  })

  // AI 占位消息
  const aiMsg: ChatMsg = {
    id: Date.now() + '_ai',
    role: 'assistant',
    content: '',
    loading: true,
  }

  messages.value.push(aiMsg);

  nextTick(scrollBottom);

  const aiMsgIndex = messages.value.length - 1;

  try {
    const res = await axios.get(chatUrl, { params: { query: text } });

    // 
    messages.value[aiMsgIndex].content = res.data.answer;
    messages.value[aiMsgIndex].loading = false;

  } catch (e) {
    messages.value[aiMsgIndex].content = '请求失败';
    messages.value[aiMsgIndex].loading = false;
  }

  nextTick(scrollBottom);
}

const scrollBottom = () => {
  if (chatRef.value) {
    chatRef.value.scrollTop = chatRef.value.scrollHeight
  }
}

// onMounted(() => {
//   messages.value.push({
//     id: 'welcome',
//     role: 'assistant',
//     content: '你好，我是 AI，有什么可以帮你？'
//   })
// })
</script>

<template>
  <div class="chat-container card flex-col-box">
    <div class="chat-list flex-col-box" ref="chatRef">
      <template v-if="messages.length === 0">
        <div class="empty-state">
          <div class="empty-title">开始聊天</div>
          <div class="empty-desc">请输入问题，与 AI 对话</div>
        </div>
      </template>

      <template v-else>
        <ChatMessage v-for="msg in messages" :key="msg.id" :message="msg" />
      </template>
      <div class="recommend-card flex-row-box">
        <div class="recommend-type-checkbox flex-row-box">
          <div class="recommend-type-item">选择知识库回答</div>
          <div class="recommend-type-item">选择数据库回答</div>
        </div>
      </div>
    </div>

    <ChatInput @send="onSend" />
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.chat-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  gap: 15px;
  overflow: hidden;
}

.chat-list {
  border: 1px solid #ccc;
  flex: 1;
  overflow-y: auto;
  position: relative;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 12px;
  justify-content: space-between;
  gap: 12px;
}

.recommend-card {
  height: 35px;
  width: 100%;
  align-items: center;
}

.recommend-type-checkbox {
  gap: 12px;
}

.recommend-type-item {
  cursor: pointer;
  border: 1px solid #ccc;
  border-radius: 16px;
  padding: 0 12px;
  user-select: none;
  transition: all 0.25s ease;
}

.recommend-type-item:hover {
  background: #f5f9ff;
  transition: all 0.25s ease;
}

/* 空状态 */
.empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  color: #999;
  text-align: center;
  pointer-events: none;
}

.empty-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
}

.card {
  background: linear-gradient(135deg,
      #ffffff 0%,
      #f5f9ff 40%,
      #ecf4ff 100%);

  border-radius: 16px;
  padding: 16px;

  box-shadow:
    0 8px 24px rgba(64, 158, 255, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);

  border: 1px solid rgba(64, 158, 255, 0.15);

  transition: all 0.25s ease;
}


.chat-card {
  display: flex;
  flex-direction: column;
  gap: 12px;

  backdrop-filter: blur(6px);
}

.flex-row-box {
  display: flex;
}

.flex-col-box {
  display: flex;
  flex-direction: column;
}
</style>
