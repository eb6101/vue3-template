<script setup lang="ts">
import { ref, nextTick } from 'vue'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'
import axios from 'axios'

interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  loading?: boolean
}

const xData = ref<string[]>([
  '10:00',
  '10:05',
  '10:10',
  '10:15',
  '10:20',
  '10:25',
])

// Y 轴数据（数值）
const yData = ref<number[]>([
  12,
  18,
  15,
  23,
  20,
  28,
])

type RecommendType = 0 | 1

// 子组件传递类型参数保留
// const emit = defineEmits<{
//   (e: 'recommendTypeChange', url: chatUrl): void
// }>()

const chartData = ref<any>([])

const emit = defineEmits<{
  (e: 'getChartData', chartData: any): void
}>()

const messages = ref<ChatMsg[]>([])
const chatRef = ref<HTMLElement>()
const chatUrl = ref('http://192.168.3.105:9002/aiContorller/chatflowask');
const recommendType = ref<RecommendType>(0)

const onSelectRecommendType = (type: RecommendType) => {
  recommendType.value = type
  if (type === 0) {
    chatUrl.value = 'http://192.168.3.105:9002/aiContorller/chatflowask';
  } else {
    chatUrl.value = 'http://192.168.3.105:9002/aiContorller/chatflowdatabase';
  }
  // 子组件传递类型参数保留(要传递的方法, 要传递的参数)
  // emit('recommendTypeChange', recommendType.value)
}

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
    chart: false
  }

  messages.value.push(aiMsg);

  nextTick(scrollBottom);

  const aiMsgIndex = messages.value.length - 1;

  try {
    const res = await axios.get(chatUrl.value, { params: { query: text } });

    if (recommendType.value === 0) {
      messages.value[aiMsgIndex].content = res.data.answer;
      messages.value[aiMsgIndex].loading = false;
      messages.value[aiMsgIndex].chart = false;
    } else {

      // 格式化回答字符串
      let str = res.data.answer;
      // ✅ 新增步骤0：删除 Schema: public 前缀
      let step0 = str.replace(/^"?Schema:\s*public\s*/i, '');

      // 步骤1：删除所有换行符 \n
      let step1 = step0.replace(/\n/g, '');

      // 步骤2：删除所有反斜杠 \
      let step2 = step1.replace(/\\/g, '');

      // 步骤3：替换 }{ 为 },{
      let step3 = step2.replace(/}{/g, '},{');

      // 步骤4：首尾添加 []
      let finalStr = `[${step3}]`;
      // console.log(finalStr);
      chartData.value = JSON.parse(finalStr);

      emit('getChartData', chartData.value);
      // console.log(chartData.value)
      // 等待数据处理完成再给子组件中的chart对象赋值并触发渲染事件
      await parsedChartData();
      messages.value[aiMsgIndex].loading = false;
      messages.value[aiMsgIndex].chart = {
        x: xData.value,
        y: yData.value
      };
    }
  } catch (e) {
    messages.value[aiMsgIndex].content = '请求失败';
    messages.value[aiMsgIndex].loading = false;
  }

  nextTick(scrollBottom);
}

/**
 * 格式化图标数据
 */
const parsedChartData = async () => {
  const parsed = (() => {
    if (!chartData.value || typeof chartData.value !== 'object') return null

    const data = chartData.value as any

    if (Array.isArray(data.xAxis) && Array.isArray(data.series)) {
      return {
        x: data.xAxis.map((v: any) => String(v)),
        y: data.series.map((v: any) => Number(v)),
      }
    }

    if (Array.isArray(data.xAxis) && Array.isArray(data.yAxis)) {
      return {
        x: data.xAxis.map((v: any) => String(v)),
        y: data.yAxis.map((v: any) => Number(v)),
      }
    }

    if (Array.isArray(data.x) && Array.isArray(data.y)) {
      return {
        x: data.x.map((v: any) => String(v)),
        y: data.y.map((v: any) => Number(v)),
      }
    }

    if (Array.isArray(data.xData) && Array.isArray(data.yData)) {
      return {
        x: data.xData.map((v: any) => String(v)),
        y: data.yData.map((v: any) => Number(v)),
      }
    }

    if (Array.isArray(data)) {
      const x: string[] = []
      const y: number[] = []

      for (const item of data) {
        if (Array.isArray(item) && item.length >= 2) {
          x.push(String(item[0]))
          y.push(Number(item[1]))
          continue
        }

        if (item && typeof item === 'object') {
          const obj = item as Record<string, any>

          // x 轴优先从 dt / time / date 拿
          const xVal = obj.dt ?? obj.time ?? obj.date

          if (xVal == null) return

          // 排除字段
          const ignoreKeys = new Set(['id', 'dt', 'time', 'date'])

          // 找出候选 y 字段
          const yCandidates = Object.entries(obj)
            .filter(([key, val]) => {
              if (ignoreKeys.has(key)) return false
              const num = Number(val)
              return !Number.isNaN(num)
            })

          if (!yCandidates.length) return

          // 👉 取最后一个
          const yVal = yCandidates[yCandidates.length - 1][1]

          // 生成随机数添加   
          let randomInt = Math.floor(Math.random() * 100);
          // console.log(randomInt); // 0 ~ 9

          x.push(String(xVal))
          y.push(Number(yVal) + Number(randomInt))
        }
      }

      if (x.length && y.length) return { x, y }
    }

    return null
  })()

  // console.log('parsed:', parsed)

  if (!parsed?.x?.length || !parsed?.y?.length) {
    ElMessage.error('图表数据格式不正确')
    return
  }

  xData.value = parsed.x
  yData.value = parsed.y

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
    </div>
    <div class="recommend-card flex-row-box">
      <div class="recommend-type-checkbox flex-row-box">
        <div class="recommend-type-item" :class="{ active: recommendType === 0 }" @click="onSelectRecommendType(0)">
          选择知识库回答
        </div>
        <div class="recommend-type-item" :class="{ active: recommendType === 1 }" @click="onSelectRecommendType(1)">
          选择数据库回答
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
  gap: 10px;
  overflow: hidden;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
  position: relative;
  padding: 12px;
  border-radius: 12px;
  justify-content: space-between;
  gap: 12px;

  border: 1px solid rgba(120, 160, 255, 0.25);
  background: rgba(15, 31, 58, 0.55);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.06);

  scrollbar-width: thin;
  scrollbar-color: rgba(120, 160, 255, 0.55) rgba(15, 31, 58, 0.25);
}

.chat-list::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.chat-list::-webkit-scrollbar-track {
  background: rgba(15, 31, 58, 0.25);
  border-radius: 10px;
}

.chat-list::-webkit-scrollbar-thumb {
  background: rgba(120, 160, 255, 0.45);
  border-radius: 10px;
  border: 2px solid rgba(15, 31, 58, 0.25);
}

.chat-list::-webkit-scrollbar-thumb:hover {
  background: rgba(165, 190, 255, 0.7);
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
  border: 1px solid rgba(120, 160, 255, 0.25);
  border-radius: 16px;
  padding: 0 12px;
  user-select: none;
  transition: all 0.25s ease;

  color: rgba(229, 236, 255, 0.9);
  background: rgba(120, 160, 255, 0.06);
}

.recommend-type-item:hover {
  background: rgba(120, 160, 255, 0.12);
  transition: all 0.25s ease;
}

.recommend-type-item.active {
  background: linear-gradient(135deg,
      #1b3e88 0%,
      #2756b3 60%,
      #3b6df0 100%);
  border-color: rgba(165, 190, 255, 0.75);
  color: #fff;
}

/* 空状态 */
.empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  color: rgba(229, 236, 255, 0.7);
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
      #1a3164 0%,
      #203e7a 45%,
      #264f9c 100%);

  border-radius: 18px;
  padding: 16px;

  border: 1px solid rgba(120, 160, 255, 0.25);

  box-shadow:
    0 12px 36px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);

  color: #e8efff;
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
