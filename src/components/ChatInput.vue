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
}

.input-box {
    height: 100%;
}

.send-btn {
  height: 100%;
}

.flex-row-box {
  display: flex;
}

</style>
