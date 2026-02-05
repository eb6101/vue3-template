<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  message: {
    role: 'user' | 'assistant'
    content: string
    loading?: boolean
  }
}>()

const chartRef = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null
let resizeObserver: ResizeObserver | null = null

const handleChartResize = () => chart?.resize()

const renderChart = () => {
  if (!chart || !props.message.chart) return

  const option: echarts.EChartsOption = {
    grid: {
      left: '4%',
      right: '4%',
      top: '12%',
      bottom: '10%',
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderColor: '#409eff',
      borderWidth: 1,
      textStyle: { color: '#333' },
    },
    xAxis: {
      type: 'category',
      data: props.message.chart.x,
      boundaryGap: false,

      axisLine: {
        lineStyle: {
          color: '#c6d8ff',
        },
      },
      axisTick: { show: false },

      axisLabel: {
        color: '#fff',
        formatter: (value: string) => {
          if (!value) return ''
          const [date, time] = value.split(' ')
          return time ? `${time}\n${date}` : value
        },
      },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: {
        lineStyle: {
          color: 'rgba(64,158,255,0.15)',
          type: 'dashed',
        },
      },
      axisLabel: { color: '#fff' },
    },
    series: [
      {
        name: '示例数据',
        type: 'line',
        data: props.message.chart.y,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 3, color: '#409eff' },
        itemStyle: { color: '#409eff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64,158,255,0.35)' },
            { offset: 1, color: 'rgba(64,158,255,0.05)' },
          ]),
        },
      },
    ],
  }

  chart.setOption(option)
  chart.resize()
}

const ensureChart = async () => {
  if (props.message.loading) return
  if (!props.message.chart) return

  await nextTick()
  if (!chartRef.value) return

  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  renderChart()

  if (typeof ResizeObserver !== 'undefined') {
    if (!resizeObserver) {
      resizeObserver = new ResizeObserver(() => chart?.resize())
    }
    resizeObserver.observe(chartRef.value)
  } else {
    window.addEventListener('resize', handleChartResize)
  }
}

watch(
  () => [props.message.loading, props.message.chart] as const,
  async ([loading, chartData]) => {
    if (loading) return
    if (!chartData) {
      resizeObserver?.disconnect()
      resizeObserver = null
      window.removeEventListener('resize', handleChartResize)
      chart?.dispose()
      chart = null
      return
    }
    await ensureChart()
  },
  { deep: true, immediate: true }
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', handleChartResize)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div :class="['msg', message.role, { 'has-chart': !!message.chart }]">
    <div class="bubble">
      <span v-if="message.loading" class="thinking">
        <i></i><i></i><i></i>
      </span>
      <template v-else>
        <div v-if="message.chart" ref="chartRef" class="msg-chart"></div>
        <span v-if="message.content">{{ message.content }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.msg {
  display: flex;
  margin: 10px;
}

/* =========================
   Message Alignment
========================= */

.msg.user {
  justify-content: flex-end;
}

.msg.assistant {
  justify-content: flex-start;
}

/* =========================
   Bubble Core
========================= */

.bubble {
  max-width: 45%;
  padding: 10px 12px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  background: linear-gradient(135deg,
      #1a2f5e 0%,
      #223f7c 50%,
      #2c5cc2 100%);

  color: #eaf0ff;
  font-size: 14px;
  line-height: 1.6;

  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);

  word-break: break-word;
}

.msg.has-chart .bubble {
  width: 45%;
  max-width: 45%;
}

.msg-chart {
  width: 100%;
  height: 240px;
}

/* =========================
   User Bubble – Stronger Blue
========================= */

.user .bubble {
  background: linear-gradient(135deg,
      #1b3e88 0%,
      #2756b3 60%,
      #3b6df0 100%);

  color: #ffffff;

  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

/* =========================
   Assistant Bubble – Calm Tech
========================= */

.assistant .bubble {
  background: linear-gradient(135deg,
      #172a52 0%,
      #1e3a73 50%,
      #264f9c 100%);

  color: #dfe9ff;
}

/* =========================
   Thinking Animation
========================= */

.thinking {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.thinking i {
  width: 6px;
  height: 6px;
  border-radius: 50%;

  background-color: #78a0ff;
  opacity: 0.3;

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
</style>
