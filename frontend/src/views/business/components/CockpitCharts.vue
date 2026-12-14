<template>
  <div ref="chartRoot" class="combo-chart" @mouseleave="hover = null">
    <svg :viewBox="`0 0 ${chartWidth} 230`" role="img" :aria-label="title">
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#42b7ff" stop-opacity=".42" />
          <stop offset="100%" stop-color="#42b7ff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g v-for="tick in ticks" :key="tick">
        <line :x1="42" :x2="plotRight" :y1="y(tick)" :y2="y(tick)" stroke="rgba(133,180,227,.13)" stroke-dasharray="3 5" />
        <text :x="32" :y="y(tick) + 4" text-anchor="end" class="axis">{{ tick }}</text>
      </g>
      <text v-for="tick in lineTicks" :key="`r-${tick}`" :x="chartWidth - 27" :y="lineY(tick) + 4" text-anchor="middle" class="axis">{{ tick }}</text>
      <text v-for="(label, i) in labels" :key="label" :x="x(i)" :y="222" text-anchor="middle" class="axis">{{ label }}</text>
      <rect v-for="(value, i) in values" v-show="visible.bar" :key="`bar-${i}`" :x="x(i) - barWidth / 2" :y="barY(value)" :width="barWidth" :height="200 - barY(value)" rx="3" fill="url(#barGradient)" class="chart-bar" />
      <defs><linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#37a8ff" /><stop offset="100%" stop-color="#1762bc" /></linearGradient></defs>
      <path v-show="visible.line" :d="areaPath" :fill="`url(#${gradientId})`" />
      <path v-show="visible.line" :d="linePath" fill="none" stroke="#52d2c2" stroke-width="2.5" stroke-linejoin="round" />
      <circle v-for="(value, i) in lineValues" v-show="visible.line" :key="`dot-${i}`" :cx="x(i)" :cy="lineY(value)" r="3.5" fill="#8ce9db" stroke="#123c61" stroke-width="2" />
      <rect v-for="(_, i) in labels" :key="`hit-${i}`" :x="x(i) - step / 2" y="10" :width="step" height="200" fill="transparent" class="chart-hit" @mouseenter="hover = i" @click="$emit('drill', i)" />
      <line v-if="hover !== null" :x1="x(hover)" :x2="x(hover)" y1="10" y2="204" stroke="rgba(102,195,255,.4)" stroke-dasharray="3 3" />
    </svg>
    <div v-if="hover !== null" class="chart-tooltip" :style="{ left: `${Math.min(82, Math.max(8, (x(hover) / chartWidth) * 100))}%` }">
      <strong>{{ labels[hover] }}</strong>
      <span v-show="visible.bar"><i class="blue"></i>{{ barLabel }}：{{ values[hover].toLocaleString() }}{{ barUnit }}</span>
      <span v-show="visible.line"><i class="cyan"></i>{{ lineLabel }}：{{ lineValues[hover].toLocaleString() }}{{ lineUnit }}</span>
    </div>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
const emit = defineEmits(['drill'])
const props = defineProps({
  labels: { type: Array, required: true }, values: { type: Array, required: true },
  lineValues: { type: Array, required: true }, barLabel: { type: String, default: '签约金额' },
  lineLabel: { type: String, default: '合同数量' }, barUnit: { type: String, default: '' }, lineUnit: { type: String, default: '' },
  visible: { type: Object, required: true }, title: { type: String, default: '月度趋势图' }
})
const chartRoot = ref(null)
const chartWidth = ref(720)
const hover = ref(null)
let resizeObserver
const gradientId = computed(() => `area-${Math.random().toString(36).slice(2, 9)}`)
const plotRight = computed(() => chartWidth.value - 36)
const step = computed(() => (plotRight.value - 42) / Math.max(props.labels.length - 1, 1))
const x = (i) => 42 + i * step.value
onMounted(() => {
  const updateWidth = () => { chartWidth.value = Math.max(320, Math.floor(chartRoot.value?.clientWidth || 720)) }
  updateWidth()
  resizeObserver = new ResizeObserver(updateWidth)
  if (chartRoot.value) resizeObserver.observe(chartRoot.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
const max = computed(() => Math.max(...props.values, 1) * 1.18)
const lineMax = computed(() => Math.max(...props.lineValues, 1) * 1.35)
const ticks = computed(() => [0, .25, .5, .75, 1].map(v => Number((max.value * v).toFixed(max.value < 10 ? 1 : 0))))
const lineTicks = computed(() => [0, .25, .5, .75, 1].map(v => Number((lineMax.value * v).toFixed(lineMax.value < 10 ? 1 : 0))))
const y = (v) => 200 - (v / max.value) * 180
const barY = (v) => y(v)
const lineY = (v) => 200 - (v / lineMax.value) * 180
const barWidth = computed(() => Math.min(28, step.value * .46))
const points = computed(() => props.lineValues.map((v, i) => [x(i), lineY(v)]))
const linePath = computed(() => points.value.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' '))
const areaPath = computed(() => `${linePath.value} L${x(props.lineValues.length - 1)},200 L42,200 Z`)
</script>
<style scoped>
.combo-chart { position: relative; width: 100%; max-width: 100%; }
.combo-chart svg { display: block; width: 100%; height: 230px; }
.axis { fill: #7894b2; font-size: 10px; }
.chart-bar { transition: opacity .2s; }.chart-hit { cursor: pointer; }
.chart-tooltip { position: absolute; z-index: 5; top: 12px; display: grid; gap: 6px; min-width: 132px; padding: 10px 12px; border: 1px solid rgba(100,177,240,.3); border-radius: 9px; background: rgba(7,25,47,.96); box-shadow: 0 8px 22px rgba(0,0,0,.3); transform: translateX(-50%); pointer-events: none; }
.chart-tooltip strong { color: #e6f3ff; font-size: 11px; }
.chart-tooltip span { display: flex; align-items: center; gap: 6px; color: #a8c0d8; font-size: 10px; white-space: nowrap; }
.chart-tooltip i { width: 6px; height: 6px; border-radius: 50%; }
.chart-tooltip i.blue { background: #37a8ff; }.chart-tooltip i.cyan { background: #52d2c2; }
</style>
