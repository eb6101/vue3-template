<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const emit = defineEmits(['send'])
const text = ref('')

const send = () => {
  if (!text.value.trim()) {
    ElMessage.error('不能发送空消息');
    return;
  }
  emit('send', text.value)
  text.value = ''
}
</script>

<template>
  <div class="chat-input flex-row-box">
    <el-input
      v-model="text"
      type="textarea"
      :rows="4"
      placeholder="请输入内容"
      @keydown.enter.exact.prevent="send"
      class="input-box"
    />
    <el-button class="send-btn" type="primary" @click="send">发送</el-button>
  </div>
</template>

<style scoped>
.chat-input {
  gap: 10px;
  align-items: stretch;
}

.input-box {
  flex: 1;
}

.input-box :deep(.el-textarea__inner) {
  background: rgba(15, 31, 58, 0.65);
  border: 1px solid rgba(120, 160, 255, 0.35);
  color: #eaf0ff;
  border-radius: 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.input-box :deep(.el-textarea__inner::placeholder) {
  color: rgba(229, 236, 255, 0.65);
}

.input-box :deep(.el-textarea__inner:hover) {
  border-color: rgba(120, 160, 255, 0.6);
}

.input-box :deep(.el-textarea__inner:focus) {
  border-color: #78a0ff;
  background: rgba(15, 31, 58, 0.78);
  box-shadow: 0 0 0 3px rgba(120, 160, 255, 0.22);
}

.send-btn {
  height: 100%;
  align-self: stretch;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid rgba(120, 160, 255, 0.35);
  background: linear-gradient(135deg,
      #1b3e88 0%,
      #2756b3 60%,
      #3b6df0 100%);
  color: #fff;
  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition: all 0.2s ease;
}

.send-btn:hover {
  border-color: rgba(165, 190, 255, 0.65);
  filter: brightness(1.05);
}

.send-btn:active {
  transform: translateY(1px);
}

.flex-row-box {
  display: flex;
}

</style>
