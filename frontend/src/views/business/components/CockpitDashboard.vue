<template>
  <section ref="root" class="cockpit" :class="{ 'is-fullscreen': isFullscreen }">
    <header class="cockpit-heading">
      <div>
        <div class="module-label">中建装饰公司 · {{ route.meta.moduleTitle }}</div>
        <h1>{{ title }}</h1>
        <p class="intro">{{ description }}</p>
      </div>
      <div class="heading-actions">
        <el-select v-if="regionOptions?.length" :model-value="region" class="region-select" placeholder="选择区域" @update:model-value="$emit('update:region', $event)">
          <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <button class="fullscreen-button" type="button" @click="toggleFullscreen"><el-icon><FullScreen v-if="!isFullscreen" /><Aim v-else /></el-icon>{{ isFullscreen ? '退出全屏' : '全屏' }}</button>
        <button class="fullscreen-button back-to-leader" type="button" @click="backToLeader"><el-icon><Back /></el-icon>返回总仓</button>
      </div>
    </header>

    <section v-if="metricGroups" class="metric-groups">
      <section v-for="group in metricGroups" :key="group.title" class="metric-group">
        <div class="metric-group-heading"><div><span class="group-mark"></span><h2>{{ group.title }}</h2><p>{{ group.subtitle }}</p></div><span class="count-pill">{{ group.items.length }} 项指标</span></div>
        <div class="metrics-grid" :style="{ '--metric-count': group.items.length }">
          <article v-for="(item, index) in group.items" :key="item.label" class="glass-card metric-card drill-trigger" tabindex="0" role="button" :aria-label="`查看${item.label}构成`" @click="openMetricDrill(item)" @keydown.enter="openMetricDrill(item)">
            <div class="metric-top"><span>{{ item.label }}</span><span class="metric-icon" :class="`tone-${index % 4}`"><el-icon><component :is="item.icon || 'TrendCharts'" /></el-icon></span></div>
            <div class="metric-value"><strong>{{ display(item) }}</strong><em>{{ item.unit }}</em></div>
            <div class="metric-foot"><span :class="item.status || (item.change >= 0 ? 'up' : 'down')">{{ item.change >= 0 ? '↗' : '↘' }} {{ Math.abs(item.change) }}%</span><small>{{ item.note }}</small></div>
          </article>
        </div>
      </section>
    </section>
    <section v-else class="metrics-grid" :style="{ '--metric-count': metrics.length }">
      <article v-for="(item, index) in metrics" :key="item.label" class="glass-card metric-card drill-trigger" tabindex="0" role="button" :aria-label="`查看${item.label}构成`" @click="openMetricDrill(item)" @keydown.enter="openMetricDrill(item)">
        <div class="metric-top"><span>{{ item.label }}</span><span class="metric-icon" :class="`tone-${index % 4}`"><el-icon><component :is="item.icon || 'TrendCharts'" /></el-icon></span></div>
        <div class="metric-value"><strong>{{ display(item) }}</strong><em>{{ item.unit }}</em></div>
        <div class="metric-foot"><span :class="item.change >= 0 ? 'up' : 'down'">{{ item.change >= 0 ? '↗' : '↘' }} {{ Math.abs(item.change) }}%</span><small>{{ item.note }}</small></div>
      </article>
    </section>

    <section v-if="flow" class="glass-card flow-card drill-trigger" tabindex="0" role="button" :aria-label="`查看${flow.title}构成`" @click="openFlowDrill()" @keydown.enter="openFlowDrill()">
      <div class="section-head"><div><h2>{{ flow.title }}</h2><p>{{ flow.subtitle }}</p></div><span class="count-pill">全过程闭环</span></div>
      <div class="flow-steps">
        <template v-for="(item, index) in flow.items" :key="item.name">
          <article class="flow-step" @click.stop="openFlowDrill(item)">
            <div class="flow-title"><span class="flow-dot" :class="`tone-${index % 4}`"></span><strong>{{ item.name }}</strong><span class="flow-en">{{ item.en }}</span></div>
            <div class="flow-value">{{ item.value }}<small> 项</small></div>
            <p>{{ item.note }}</p>
          </article>
          <div class="flow-arrow">→</div>
        </template>
      </div>
    </section>

    <section class="chart-grid" :class="`layout-${layout}`">
      <article v-for="(panel, index) in panels" :key="panel.title" class="glass-card chart-card drill-trigger" :class="panel.span ? `span-${panel.span}` : ''" tabindex="0" role="button" :aria-label="`查看${panel.title}构成`" @click="openPanelDrill(panel)" @keydown.enter="openPanelDrill(panel)">
        <div class="section-head">
          <div><h2>{{ panel.title }}</h2><p v-if="panel.subtitle">{{ panel.subtitle }}</p></div>
          <div v-if="panel.legend" class="chart-legend">
            <button v-for="item in panel.legend" :key="item.key" type="button" :class="{ muted: !panel.visible[item.key] }" @click.stop="panel.visible[item.key] = !panel.visible[item.key]"><i :class="item.color"></i>{{ item.label }}</button>
          </div>
          <span v-else-if="panel.tag" class="count-pill">{{ panel.tag }}</span>
        </div>
        <template v-if="panel.type === 'combo'">
          <CockpitCharts v-bind="panel.chart" :visible="panel.visible" @drill="index => openMonthDrill(panel, index)" />
        </template>
        <div v-else-if="panel.type === 'donut'" class="donut-layout" :class="{ centered: panel.center }">
          <div class="donut-wrap" @mousemove="onDonutMove($event, panel)" @mouseleave="donutTooltip = null">
            <svg viewBox="0 0 180 180" role="img" :aria-label="panel.title">
              <circle cx="90" cy="90" r="66" fill="none" stroke="rgba(255,255,255,.045)" stroke-width="25" />
              <circle v-for="segment in donutSegments(panel.data)" :key="segment.label" cx="90" cy="90" r="66" fill="none" :stroke="segment.color" stroke-width="25" :stroke-dasharray="`${segment.length} ${414.69 - segment.length}`" :stroke-dashoffset="-segment.offset" transform="rotate(-90 90 90)" class="donut-segment" @click.stop="openItemDrill(panel, segment)" />
            </svg>
            <div class="donut-center"><strong>{{ panel.center || total(panel.data).toLocaleString() }}</strong><span>{{ panel.centerLabel || '合计' }}</span></div>
            <div v-if="donutTooltip" class="donut-tooltip">{{ donutTooltip }}</div>
          </div>
          <div class="donut-legend">
            <div v-for="item in panel.data" :key="item.label" @click.stop="openItemDrill(panel, item)"><span><i :style="{ background: item.color }"></i>{{ item.label }}</span><strong>{{ item.value.toLocaleString() }}<small>{{ item.unit || '' }}</small></strong></div>
          </div>
        </div>
        <div v-else-if="panel.type === 'bars'" class="bar-list">
          <div v-for="(item, i) in panel.data" :key="item.label" class="bar-row" :style="{ '--bar-color': colors[i % colors.length] }" @click.stop="openItemDrill(panel, item)">
            <span class="bar-label">{{ item.label }}</span><div class="bar-track"><span :style="{ width: `${(item.value / maxValue(panel.data)) * 100}%` }"></span></div><strong>{{ item.value.toLocaleString() }}<small>{{ item.unit || '' }}</small></strong>
          </div>
        </div>
        <div v-else-if="panel.type === 'columns'" class="column-list">
          <div v-for="item in panel.data" :key="item.label" class="column-item" @click.stop="openItemDrill(panel, item)"><strong>{{ item.value }}</strong><div class="column-track"><span :style="{ height: `${(item.value / maxValue(panel.data)) * 100}%` }"></span></div><small>{{ item.label }}</small></div>
        </div>
        <div v-else-if="panel.type === 'rank'" class="rank-list">
          <div v-for="(item, i) in rankItems(panel.data)" :key="item.label" class="rank-row" @click.stop="openItemDrill(panel, item)">
            <span class="rank-index" :class="{ hot: i < 3 }">{{ String(i + 1).padStart(2, '0') }}</span><span class="rank-name" :title="item.label">{{ item.label }}</span>
            <div class="rank-track"><span :style="{ width: `${(item.value / maxValue(panel.data)) * 100}%` }"></span></div><strong>{{ item.value.toFixed(2) }}<small> {{ panel.unit || '亿元' }}</small></strong>
          </div>
        </div>
        <div v-else-if="panel.type === 'lines'" class="mini-lines">
          <div v-for="item in panel.data" :key="item.label" class="mini-line-group">
            <svg v-for="(series, seriesIndex) in item.series" :key="series.label" v-show="panel.visible[seriesIndex === 0 ? 'a' : 'b']" viewBox="0 0 360 150" role="img" :aria-label="`${item.label}：${series.label}`">
              <text x="28" y="12" :fill="series.color" class="series-label">{{ series.label }}</text>
              <line v-for="y in [20, 55, 90, 125]" :key="y" x1="28" x2="350" :y1="y" :y2="y" stroke="rgba(133,180,227,.12)" stroke-dasharray="3 5" />
              <path :d="sparkPath(series.values, sparkMax(item.series))" fill="none" :stroke="series.color" stroke-width="2" stroke-linejoin="round" />
              <text v-for="(label, i) in item.labels" :key="label" :x="28 + i * (322 / (item.labels.length - 1))" y="145" text-anchor="middle" class="axis">{{ label }}</text>
              <rect v-for="(label, i) in item.labels" :key="`hit-${label}`" :x="28 + i * (322 / (item.labels.length - 1)) - 14" y="18" width="28" height="112" fill="transparent" class="line-hit" @click.stop="openMonthDrill(panel, i)" />
            </svg>
          </div>
        </div>
      </article>
    </section>
    <DataDrillPanel :entry="currentDrill" :stack="drillStack" @close="closeDrill" @back="backDrill" @drill="drillInto" @project="openProjectDrill" />
    <footer class="footer-note">中建装饰公司智慧驾驶舱系统</footer>
  </section>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CockpitCharts from './CockpitCharts.vue'
import DataDrillPanel from './DataDrillPanel.vue'
import { createCockpitFlowDrill, createCockpitItemDrill, createCockpitMetricDrill, createCockpitMonthDrill, createCockpitPanelDrill, createCockpitPartDrill } from '../cockpit-drill'

const props = defineProps({
  title: String, description: String,
  metrics: { type: Array, default: () => [] }, metricGroups: { type: Array, default: null }, panels: { type: Array, required: true },
  flow: Object, layout: { type: String, default: 'standard' },
  region: { type: String, default: '全国' }, regionOptions: { type: Array, default: null }
})
const route = useRoute()
const router = useRouter()
const root = ref(null)
const isFullscreen = ref(false)
const donutTooltip = ref(null)
const drillStack = ref([])
const currentDrill = computed(() => drillStack.value.at(-1) || null)
const drillContext = computed(() => ({ domain: route.meta.moduleTitle || props.title, region: props.region }))
const colors = ['#37a8ff', '#52d2c2', '#8d8bff', '#f3b95f', '#4d8ae6', '#df789b']
const progress = ref(0)
let frame
const display = (item) => item.decimals === 0 ? Math.round(item.value * progress.value).toLocaleString() : (item.value * progress.value).toFixed(item.decimals ?? 2)
const animate = () => {
  cancelAnimationFrame(frame)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress.value = 1; return }
  const start = performance.now()
  const tick = (now) => {
    const p = Math.min((now - start) / 700, 1)
    progress.value = 1 - Math.pow(1 - p, 3)
    if (p < 1) frame = requestAnimationFrame(tick)
  }
  progress.value = 0
  frame = requestAnimationFrame(tick)
}
const total = (data) => data.reduce((sum, item) => sum + item.value, 0)
const maxValue = (data) => Math.max(...data.map(item => item.value), 1)
const circumference = 2 * Math.PI * 66
const donutSegments = (data) => {
  let offset = 0
  return data.map(item => {
    const length = (item.value / total(data)) * circumference
    const segment = { ...item, length, offset }
    offset += length
    return segment
  })
}
const onDonutMove = (event, panel) => {
  const rect = event.currentTarget.getBoundingClientRect()
  const dx = event.clientX - rect.left - rect.width / 2
  const dy = event.clientY - rect.top - rect.height / 2
  const distance = Math.sqrt(dx * dx + dy * dy)
  if (distance < rect.width * .2 || distance > rect.width * .48) { donutTooltip.value = null; return }
  let angle = Math.atan2(dy, dx) + Math.PI / 2
  if (angle < 0) angle += Math.PI * 2
  const target = (angle / (Math.PI * 2)) * total(panel.data)
  let current = 0
  const found = panel.data.find(item => { current += item.value; return target <= current })
  donutTooltip.value = found ? `${found.label}：${found.value.toLocaleString()}${found.unit || ''}` : null
}
const rankItems = (data) => [...data].sort((a, b) => b.value - a.value)
const sparkMax = (series) => Math.max(...series.flatMap(item => item.values), 1)
const sparkPath = (values, max = Math.max(...values, 1)) => values.map((value, i) => `${i ? 'L' : 'M'}${28 + i * (322 / (values.length - 1))},${125 - (value / max) * 105}`).join(' ')
const openDrill = entry => { drillStack.value = [entry] }
const closeDrill = () => { drillStack.value = [] }
const backDrill = () => { if (drillStack.value.length > 1) drillStack.value.pop() }
const openMetricDrill = metric => openDrill(createCockpitMetricDrill(metric, drillContext.value))
const openPanelDrill = panel => openDrill(createCockpitPanelDrill(panel, drillContext.value))
const openItemDrill = (panel, item) => openDrill(createCockpitItemDrill(panel, item, drillContext.value))
const openMonthDrill = (panel, index) => openDrill(createCockpitMonthDrill(panel, index, drillContext.value))
const openFlowDrill = item => {
  if (!props.flow) return
  if (item) { openDrill(createCockpitFlowDrill(props.flow, item, drillContext.value)); return }
  const breakdown = props.flow.items.map(step => ({ ...createCockpitFlowDrill(props.flow, step, drillContext.value), label: step.name }))
  openDrill({ title: props.flow.title, value: breakdown.reduce((sum, entry) => sum + Number(entry.value || 0), 0), displayValue: breakdown.reduce((sum, entry) => sum + Number(entry.value || 0), 0).toLocaleString(), unit: '项', description: props.flow.subtitle, formula: '四环节总量 = 各环节业务数量之和', note: '点击环节查看明细', rows: [], breakdown, breakdownTotal: breakdown.reduce((sum, entry) => sum + Number(entry.value || 0), 0) })
}
const drillInto = part => drillStack.value.push(createCockpitPartDrill(part, drillContext.value))
const openProjectDrill = async row => {
  if (!row.project) return
  if (document.fullscreenElement) { try { await document.exitFullscreen() } catch { /* 忽略退出全屏异常 */ } }
  await router.push({ path: '/project-ledger', query: { keyword: row.project.项目名称, project: row.project.项目名称 } })
}
const onDrillKeydown = event => { if (event.key === 'Escape' && drillStack.value.length) closeDrill() }
const syncFullscreen = () => { isFullscreen.value = Boolean(document.fullscreenElement) }
const toggleFullscreen = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (root.value?.requestFullscreen) await root.value.requestFullscreen()
  } catch { isFullscreen.value = false }
}
const backToLeader = async () => {
  try {
    if (document.fullscreenElement !== document.documentElement) await document.documentElement.requestFullscreen()
  } catch { /* 浏览器限制时仍正常返回总仓 */ }
  await router.push('/leadership')
}
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('keydown', onDrillKeydown)
  syncFullscreen()
  animate()
})
watch(() => props.region, animate)
onBeforeUnmount(() => { document.removeEventListener('fullscreenchange', syncFullscreen); document.removeEventListener('keydown', onDrillKeydown); cancelAnimationFrame(frame) })
</script>
<style scoped>
.cockpit { --line: rgba(136,186,237,.16); color: #edf5ff; }
.cockpit:fullscreen, .cockpit.is-fullscreen { overflow: auto; padding: 28px; background: #071a31; }
.cockpit-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 21px; }
.module-label { color: #69b8ff; font-size: 12px; letter-spacing: 1px; }
h1 { margin: 14px 0 10px; color: #eff7ff; font-size: 26px; font-weight: 600; }
.intro { margin: 0 0 28px; color: #8da8c6; font-size: 13px; }
.heading-actions { display: flex; align-items: center; gap: 10px; padding-bottom: 28px; white-space: nowrap; }
.fullscreen-button { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border: 1px solid rgba(99,170,235,.18); border-radius: 9px; color: #9fc5e7; background: rgba(43,134,214,.09); font-size: 11px; }
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: #55d4a2; box-shadow: 0 0 8px rgba(85,212,162,.62); }
.region-select { width: 112px; }.region-select :deep(.el-select__wrapper) { min-height: 33px; border-color: rgba(99,170,235,.18); border-radius: 9px; background: rgba(43,134,214,.09); box-shadow: none; }.region-select :deep(.el-select__selected-item), .region-select :deep(.el-select__placeholder) { color: #a9c8e6; font-size: 11px; }.region-select :deep(.el-select__caret) { color: #7da5c9; }
.fullscreen-button { cursor: pointer; transition: .18s; }.fullscreen-button:hover { border-color: #3c9df4; color: #dff0ff; background: rgba(43,134,214,.2); }.back-to-leader { border-color: rgba(85,212,162,.22); color: #9bddc7; background: rgba(52,183,134,.08); }.back-to-leader:hover { border-color: #55d4a2; color: #d9fff2; background: rgba(52,183,134,.18); }
.glass-card { border: 1px solid var(--line); border-radius: 15px; background: linear-gradient(140deg, rgba(17,43,75,.8), rgba(10,29,54,.83)); box-shadow: 0 13px 34px rgba(0,9,23,.22); backdrop-filter: blur(18px); }
.metric-groups { display: grid; gap: 14px; margin-bottom: 14px; }.metric-group { padding: 15px 16px 16px; border: 1px solid rgba(136,186,237,.11); border-radius: 15px; background: rgba(8,28,52,.34); }.metric-group-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }.metric-group-heading > div { display: flex; align-items: center; gap: 8px; }.metric-group-heading h2 { margin: 0; color: #dcecff; font-size: 13px; font-weight: 600; }.metric-group-heading p { margin: 0 0 0 5px; color: #708eac; font-size: 10px; }.group-mark { width: 3px; height: 14px; border-radius: 3px; background: linear-gradient(#51b5ff,#3682dc); box-shadow: 0 0 8px rgba(64,161,239,.4); }
.metrics-grid { display: grid; grid-template-columns: repeat(var(--metric-count), minmax(0, 1fr)); gap: 13px; margin-bottom: 0; }
.metric-card { min-width: 0; padding: 15px 16px 14px; transition: transform .18s, border-color .18s; }.metric-card:hover { transform: translateY(-2px); border-color: rgba(62,160,247,.42); }
.drill-trigger { cursor: pointer; }.drill-trigger:focus-visible { outline: 2px solid rgba(80,178,248,.72); outline-offset: 3px; }.flow-step, .bar-row, .column-item, .rank-row, .donut-legend > div { cursor: pointer; }.flow-step:hover, .bar-row:hover, .column-item:hover, .rank-row:hover, .donut-legend > div:hover { filter: brightness(1.12); }.line-hit { cursor: pointer; }
.metric-top { display: flex; justify-content: space-between; align-items: center; color: #a0b7d0; font-size: 11px; }
.metric-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; font-size: 14px; }
.tone-0 { color: #71c2ff; background: rgba(38,144,243,.15); }.tone-1 { color: #6bd8ea; background: rgba(58,192,208,.14); }.tone-2 { color: #aba9ff; background: rgba(135,123,255,.14); }.tone-3 { color: #67d9ad; background: rgba(59,193,135,.14); }
.metric-value { display: flex; align-items: baseline; gap: 5px; margin-top: 12px; }.metric-value strong { overflow: hidden; color: #f2f7ff; font-size: clamp(19px, 1.65vw, 27px); font-weight: 600; letter-spacing: -.5px; text-overflow: ellipsis; white-space: nowrap; }.metric-value em { color: #8fa9c4; font-size: 10px; font-style: normal; }
.metric-foot { display: flex; align-items: center; gap: 7px; margin-top: 6px; font-size: 10px; }.metric-foot span { font-weight: 600; }.metric-foot .up, .metric-foot .good { color: #66d7ae; }.metric-foot .down, .metric-foot .danger { color: #f09a9a; }.metric-foot .warning { color: #f3c477; }.metric-foot .neutral { color: #8db6dc; }.metric-foot small { overflow: hidden; color: #809ab8; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.flow-card { margin-top: 22px; margin-bottom: 14px; padding: 17px 18px; }.section-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px; }.section-head h2 { margin: 0; color: #eaf3ff; font-size: 13px; font-weight: 600; }.section-head p { margin: 5px 0 0; color: #7f9aba; font-size: 10px; }
.flow-steps { display: flex; align-items: stretch; }.flow-step { flex: 1; min-width: 0; padding: 13px 15px; border: 1px solid rgba(133,180,227,.12); border-radius: 11px; background: rgba(255,255,255,.025); }.flow-title { display: flex; align-items: center; gap: 7px; }.flow-dot { width: 7px; height: 7px; border-radius: 50%; }.flow-title strong { font-size: 12px; }.flow-en { margin-left: auto; color: #5f7d9b; font-size: 8px; letter-spacing: .6px; }.flow-value { margin-top: 11px; color: #ecf5ff; font-size: 23px; font-weight: 600; }.flow-value small { color: #8da8c6; font-size: 10px; font-weight: 400; }.flow-step p { margin: 5px 0 0; color: #7f9aba; font-size: 9px; }.flow-arrow { display: grid; place-items: center; flex: 0 0 30px; color: #4f8fc9; }
.chart-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 22px; }.chart-card { min-width: 0; padding: 17px 18px; }.chart-card.span-2 { grid-column: span 2; }
.layout-three-columns { grid-template-columns: repeat(3, minmax(0, 1fr)); }.layout-design { grid-template-columns: repeat(6, minmax(0, 1fr)); }.layout-design .chart-card { grid-column: span 2; }.layout-design .chart-card:nth-child(n+4) { grid-column: span 3; }
.count-pill { padding: 5px 8px; border: 1px solid rgba(99,170,235,.18); border-radius: 20px; color: #8dc7f7; background: rgba(43,134,214,.1); font-size: 9px; white-space: nowrap; }
.chart-legend { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }.chart-legend button { display: flex; align-items: center; gap: 5px; padding: 0; border: 0; color: #91abc8; background: none; font-size: 9px; cursor: pointer; }.chart-legend button.muted { opacity: .35; }.chart-legend i { width: 7px; height: 7px; border-radius: 2px; }.chart-legend i.blue { background: #37a8ff; }.chart-legend i.cyan { background: #52d2c2; }.chart-legend i.violet { background: #8d8bff; }
.donut-layout { display: flex; align-items: center; justify-content: space-around; gap: 18px; min-height: 205px; }.donut-layout.centered { justify-content: center; }.donut-wrap { position: relative; flex: 0 0 180px; width: 180px; }.donut-wrap svg { display: block; width: 100%; }.donut-segment { transition: stroke-width .18s, opacity .18s; cursor: pointer; }.donut-segment:hover { stroke-width: 30; }.donut-center { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; pointer-events: none; }.donut-center strong { color: #f0f7ff; font-size: 29px; }.donut-center span { margin-top: 3px; color: #809ab8; font-size: 10px; }.donut-tooltip { position: absolute; z-index: 3; bottom: 0; left: 50%; padding: 6px 9px; border: 1px solid rgba(100,177,240,.3); border-radius: 7px; background: #071b31; font-size: 10px; white-space: nowrap; transform: translateX(-50%); }
.donut-legend { display: grid; flex: 1; gap: 10px; max-width: 260px; }.donut-legend > div { display: flex; justify-content: space-between; align-items: center; gap: 10px; color: #96afc9; font-size: 10px; }.donut-legend span { display: flex; align-items: center; gap: 7px; }.donut-legend i { width: 7px; height: 7px; border-radius: 2px; }.donut-legend strong { color: #dceaff; font-size: 11px; font-weight: 500; }.donut-legend small { margin-left: 2px; color: #7793b0; font-size: 9px; }
.bar-list, .rank-list { display: grid; gap: 11px; padding-top: 4px; }.bar-row, .rank-row { display: flex; align-items: center; gap: 10px; min-width: 0; }.bar-label { flex: 0 0 82px; overflow: hidden; color: #9cb5ce; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }.bar-track, .rank-track { flex: 1; height: 8px; overflow: hidden; border-radius: 8px; background: rgba(255,255,255,.05); }.bar-track span, .rank-track span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #1d73ce, var(--bar-color, #37a8ff)); }.bar-row strong, .rank-row strong { flex: 0 0 66px; color: #dceaff; font-size: 11px; font-weight: 500; text-align: right; }.bar-row small, .rank-row small { color: #7793b0; font-size: 9px; }
.column-list { display: flex; align-items: flex-end; justify-content: space-around; gap: 12px; height: 205px; padding-top: 15px; }.column-item { display: flex; flex: 1; align-items: center; flex-direction: column; gap: 7px; height: 100%; }.column-item strong { color: #cfe5ff; font-size: 11px; font-weight: 500; }.column-track { display: flex; align-items: flex-end; width: min(46px, 70%); height: 150px; }.column-track span { width: 100%; border-radius: 5px 5px 0 0; background: linear-gradient(180deg, #3aabfa, #185da9); }.column-item small { color: #829fba; font-size: 9px; text-align: center; }
.rank-row { padding: 2px 0; transition: transform .18s; }.rank-row:hover { transform: translateX(3px); }.rank-index { flex: 0 0 22px; color: #5f7f9f; font-size: 10px; }.rank-index.hot { color: #63bdff; font-weight: 700; }.rank-name { flex: 0 0 145px; overflow: hidden; color: #adc4dc; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }.rank-track { height: 6px; }.rank-track span { background: linear-gradient(90deg, #1d68bd, #3ba9f5); }.rank-row strong { flex-basis: 76px; }
.mini-lines { display: grid; gap: 12px; }.mini-line-group { display: grid; gap: 6px; }.mini-lines svg { display: block; width: 100%; }.axis { fill: #7894b2; font-size: 8px; }.series-label { font-size: 8px; }
.footer-note { padding-top: 17px; color: #587493; text-align: center; font-size: 9px; letter-spacing: .2px; }.footer-note span { padding: 0 4px; color: #3d5d7b; }
@media (max-width: 1400px) { .metrics-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }.metric-group .metrics-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 1080px) { .chart-grid, .layout-three-columns, .layout-design { grid-template-columns: 1fr; }.chart-card.span-2, .layout-design .chart-card, .layout-design .chart-card:nth-child(n+4) { grid-column: auto; }.cockpit-heading { align-items: flex-start; flex-direction: column; }.heading-actions { padding-bottom: 0; }.flow-steps { flex-wrap: wrap; gap: 8px; }.flow-step { flex-basis: 40%; }.flow-arrow { display: none; } }
@media (max-width: 700px) { .metrics-grid, .metric-group .metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }.metric-group-heading p { display: none; }.heading-actions { flex-wrap: wrap; }.donut-layout { flex-direction: column; }.donut-legend { width: 100%; max-width: none; }.rank-name { flex-basis: 90px; }.intro { margin-bottom: 18px; } }
@media (max-width: 460px) { .metrics-grid { gap: 9px; }.metric-card { padding: 12px; }.date-label { display: none; }.rank-name { flex-basis: 72px; }.bar-label { flex-basis: 60px; } }
</style>
