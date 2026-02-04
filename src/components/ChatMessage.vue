<script setup lang="ts">
defineProps<{
  message: {
    role: 'user' | 'assistant'
    content: string
    loading?: boolean
  }
}>()
</script>

<template>
  <div :class="['msg', message.role]">
    <div class="bubble">
      <span v-if="message.loading" class="thinking">
        <i></i><i></i><i></i>
      </span>
      <span v-else>{{ message.content }}</span>
    </div>
  </div>
</template>


<style scoped>
.msg {
  display: flex;
  margin: 10px;
}

.msg.user {
  justify-content: flex-end;
}

.msg.assistant {
  justify-content: flex-start;
}

.bubble {
  max-width: 70%;
  padding: 10px;
  border-radius: 8px;
  background: #f2f3f5;
}

.user .bubble {
  background: #409eff;
  color: white;
}

.thinking {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.thinking i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #999;
  animation: dot-flash 1.4s infinite ease-in-out both;
}

.thinking i:nth-child(1) {
  animation-delay: 0s;
}
.thinking i:nth-child(2) {
  animation-delay: 0.2s;
}
.thinking i:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes dot-flash {
  0% {
    opacity: 0.2;
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0.2;
  }
}

.bubble {
  background: linear-gradient(
    135deg,
    #ffffff,
    #f2f7ff
  );

  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.12);
}

.user .bubble {
  background: linear-gradient(
    135deg,
    #409eff,
    #6fb6ff
  );
}

</style>
