<template>
  <section ref="root" class="leader-cockpit" :class="{ 'is-fullscreen': isFullscreen }">
    <header class="leader-heading" :class="{ 'fullscreen-heading': isFullscreen }">
      <div v-if="isFullscreen" class="fullscreen-clock">
        <span class="clock-date">{{ dateText }}</span>
        <strong class="clock-time">{{ timeText }}</strong>
      </div>
      <div v-else class="heading-copy"><div class="module-label">中建装饰公司 · 领导驾驶总仓</div><h1>领导驾驶总仓</h1><p>汇聚经营、履约与风险预警，辅助管理层科学决策。</p></div>
      <div v-if="isFullscreen" class="fullscreen-title"><span class="title-wing"></span><h1>中建装饰公司 · 领导驾驶总仓</h1><span class="title-wing right"></span></div>
      <div class="heading-actions"><button class="fullscreen-button" @click="toggleFullscreen"><el-icon><FullScreen v-if="!isFullscreen" /><Aim v-else /></el-icon>{{ isFullscreen ? '退出全屏' : '全屏' }}</button></div>
    </header>

    <section class="metric-groups" aria-label="领导驾驶总仓核心指标">
      <div v-for="(group, groupIndex) in metricGroups" :key="groupIndex" class="metric-group">
        <article v-for="(item, itemIndex) in group" :key="item.key" class="glass-card top-metric drill-trigger" tabindex="0" role="button" :aria-label="`查看${item.label}构成`" @click="openMetricDrill(item.key)" @keydown.enter="openMetricDrill(item.key)">
          <div class="metric-head"><span>{{ item.label }}</span><span class="metric-icon" :class="`tone-${(groupIndex + itemIndex) % 5}`"><el-icon><component :is="item.icon" /></el-icon></span></div>
          <div class="metric-number"><strong>{{ formatMetric(item) }}</strong><em>{{ item.unit }}</em></div>
          <div class="metric-note"><span v-if="item.change" :class="item.status">{{ item.change }}</span><small>{{ item.note }}</small></div>
        </article>
      </div>
    </section>

    <section class="leader-main-grid">
      <div class="warning-column">
        <WarningPanel v-for="panel in warningPanels.slice(0, 2)" :key="panel.id" :panel="panel" :filter="filters[panel.id]" @filter="value => filters[panel.id] = value" @drill="row => openWarningRow(row)" @open="() => openWarningDrill(panel.title)" />
      </div>
      <article class="glass-card map-card">
        <nav class="cockpit-links" aria-label="子驾驶舱导航">
          <button v-for="item in cockpitLinks" :key="item.path" type="button" :class="item.tone" @click="openCockpit(item.path)"><el-icon><component :is="item.icon" /></el-icon><span>{{ item.label }}</span><b>↗</b></button>
        </nav>
        <ChinaOverviewMap @drill="openProvinceDrill" @region="openRegionDrill" />
      </article>
      <div class="warning-column">
        <WarningPanel v-for="panel in warningPanels.slice(2)" :key="panel.id" :panel="panel" :filter="filters[panel.id]" @filter="value => filters[panel.id] = value" @drill="row => openWarningRow(row)" @open="() => openWarningDrill(panel.title)" />
      </div>
    </section>

    <section class="bottom-charts">
      <article class="glass-card chart-card wide-chart">
        <div class="section-head"><div role="button" tabindex="0" aria-label="查看合同签约与付款趋势" @click="openTrendDrill(11)" @keydown.enter="openTrendDrill(11)"><h2>合同签约与付款趋势</h2><p>单位：亿元</p></div><div class="chart-legend" @click.stop><button :class="{ muted: !trendVisible.bar }" @click="trendVisible.bar = !trendVisible.bar"><i class="blue"></i>签约金额</button><button :class="{ muted: !trendVisible.line }" @click="trendVisible.line = !trendVisible.line"><i class="cyan"></i>付款金额</button></div></div>
        <CockpitCharts :labels="months" :values="[1.8,2.2,2.0,2.6,2.9,2.7,3.1,3.0,3.4,3.2,3.6,3.8]" :line-values="[1.4,1.6,1.5,1.9,2.1,2.0,2.3,2.2,2.5,2.4,2.7,2.9]" bar-label="签约金额" line-label="付款金额" bar-unit="亿元" line-unit="亿元" :visible="trendVisible" @drill="openTrendDrill" />
      </article>
      <article class="glass-card chart-card drill-trigger" tabindex="0" role="button" aria-label="查看区域预警构成" @click="openRegionDrill('全部区域')" @keydown.enter="openRegionDrill('全部区域')">
        <div class="section-head"><div><h2>区域预警数量</h2><p>按红 / 黄 / 绿等级统计</p></div><span class="count-pill">共 42 项</span></div>
        <div class="stacked-bars">
          <div v-for="item in regionWarnings" :key="item.label" class="stacked-row" @click.stop="openRegionDrill(item.label)"><span>{{ item.label }}</span><div class="stacked-track" title="点击查看区域明细"><i class="red" :style="{ width: item.red * 3 + '%' }"></i><i class="yellow" :style="{ width: item.yellow * 3 + '%' }"></i><i class="green" :style="{ width: item.green * 3 + '%' }"></i></div><strong>{{ item.red + item.yellow + item.green }}</strong></div>
        </div>
        <div class="level-legend"><span><i class="red"></i>红色预警</span><span><i class="yellow"></i>黄色预警</span><span><i class="green"></i>绿色正常</span></div>
      </article>
      <article class="glass-card chart-card drill-trigger" tabindex="0" role="button" aria-label="查看预警类型分布" @click="openWarningDrill('全部预警')" @keydown.enter="openWarningDrill('全部预警')">
        <div class="section-head"><div><h2>预警类型分布</h2><p>四类重点预警事项</p></div><span class="count-pill">共 42 项</span></div>
        <div class="pie-layout"><div class="pie" :style="{ background: pieBackground }"><div><strong>42</strong><span>预警总数</span></div></div><div class="pie-legend"><div v-for="item in warningTypes" :key="item.label" @click.stop="openWarningDrill(item.label)"><span><i :style="{ background: item.color }"></i>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div></div>
      </article>
    </section>
    <DataDrillPanel :entry="currentDrill" :stack="drillStack" @close="closeDrill" @back="backDrill" @drill="drillInto" @project="openProjectDrill" />
    <footer class="footer-note">中建装饰公司智慧驾驶舱系统 <span>·</span> 领导驾驶总仓</footer>
  </section>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import ChinaOverviewMap from './components/ChinaOverviewMap.vue'
import CockpitCharts from './components/CockpitCharts.vue'
import WarningPanel from './components/WarningPanel.vue'
import DataDrillPanel from './components/DataDrillPanel.vue'
import { createMetricDrill, createProvinceDrill, createRegionDrill, createTrendDrill, createWarningTypeDrill, warningProjects } from './leader-drill'
const router = useRouter()
const drillStack = ref([])
const currentDrill = computed(() => drillStack.value.at(-1) || null)
const openDrill = entry => { drillStack.value = [entry] }
const closeDrill = () => { drillStack.value = [] }
const backDrill = () => { if (drillStack.value.length > 1) drillStack.value.pop() }
const openMetricDrill = key => openDrill(createMetricDrill(key))
const openProvinceDrill = name => openDrill(createProvinceDrill(name))
const openWarningDrill = title => openDrill(createWarningTypeDrill(title))
const openWarningRow = row => {
  const type = row.meta.split(' · ')[0]
  const entry = createWarningTypeDrill(type)
  entry.title = row.name
  entry.displayValue = row.value
  entry.unit = ''
  entry.note = row.meta
  openDrill(entry)
}
const openRegionDrill = region => {
  if (region === '全部区域') {
    const entry = createRegionDrill('华北')
    entry.title = '全国区域预警项目'
    entry.description = '按国内通用区域展示项目预警分布。'
    entry.formula = '全国项目 = 华北 + 华东 + 华中 + 华南 + 西部'
    entry.rows = warningProjects.map(item => ({ name: item.项目名称, meta: `${item.省份} · ${item.状态} · ${item.最高级别}风险`, value: `${item.预警数} 条预警`, project: item }))
    entry.value = entry.displayValue = warningProjects.length
    entry.breakdown = ['华北', '华东', '华中', '华南', '西部'].map(label => ({ label, value: warningProjects.filter(item => createRegionDrill(label).rows.some(row => row.project === item)).length, unit: '个', region: label }))
    entry.breakdownTotal = warningProjects.length
    openDrill(entry)
  } else openDrill(createRegionDrill(region))
}
const trendSigned = [1.8,2.2,2.0,2.6,2.9,2.7,3.1,3.0,3.4,3.2,3.6,3.8]
const trendPaid = [1.4,1.6,1.5,1.9,2.1,2.0,2.3,2.2,2.5,2.4,2.7,2.9]
const openTrendDrill = index => openDrill(createTrendDrill(index, trendSigned[index], trendPaid[index]))
const drillInto = part => {
  if (part.region) { drillStack.value.push(createRegionDrill(part.region)); return }
  if (part.province) { drillStack.value.push(createProvinceDrill(part.province)); return }
  const parent = currentDrill.value
  const list = part.projects || []
  const unit = part.unit || parent?.unit || '个'
  const entry = { title: part.label, value: part.value, displayValue: part.displayValue ?? part.value, unit, description: part.description || `${parent?.title || ''}中“${part.label}”的明细清单。`, formula: parent?.formula || '按当前筛选口径统计', note: `明细共 ${list.length} 条`, rows: list.map(item => ({ name: item.项目名称, meta: `${item.经理部} · ${item.省份} · ${item.状态} · ${item.最高级别 || '无'}风险`, value: unit === '亿元' ? `${(Number(item.造价 || 0) / 10000).toFixed(2)} 亿元` : `${item.综合进度 ?? '—'}%`, project: item })) }
  drillStack.value.push(entry)
}
const openProjectDrill = async row => {
  if (!row.project) return
  if (document.fullscreenElement) { try { await document.exitFullscreen() } catch { /* 忽略退出全屏异常 */ } }
  await router.push({ path: '/project-ledger', query: { keyword: row.project.项目名称, project: row.project.项目名称 } })
}
const root = ref(null)
const isFullscreen = ref(false)
const now = ref(new Date())
const pad = value => String(value).padStart(2, '0')
const dateText = computed(() => {
  const value = now.value
  const week = '日一二三四五六'[value.getDay()]
  return `${value.getFullYear()}年${value.getMonth() + 1}月${value.getDate()}日星期${week}`
})
const timeText = computed(() => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(now.value.getSeconds())}`)
let clockTimer
const months = ['01月','02月','03月','04月','05月','06月','07月','08月','09月','10月','11月','12月']
const metricGroups = [
  [
    { key: 'in-progress-projects', label: '在建项目', value: 135, decimals: 0, unit: '个', note: '全部 151 个的 89%', icon: 'OfficeBuilding' },
    { key: 'completed-projects', label: '竣工项目', value: 10, decimals: 0, unit: '个', note: '已完工并完成验收', icon: 'CircleCheck' },
    { key: 'started-this-year', label: '今年开工项目', value: 6, decimals: 0, unit: '个', note: '涉合同额 10.13 亿', icon: 'Management' },
    { key: 'new-projects-2026', label: '2026年新开项目', value: 74, decimals: 0, unit: '个', note: '计划开工日期在 2026 年内', icon: 'Calendar' },
    { key: 'not-started-projects', label: '未开工项目', value: 12, decimals: 0, unit: '个', note: '形象进度为 0%，6.67 亿', icon: 'Clock' }
  ],
  [
    { key: 'in-progress-contracts', label: '在建合同额', value: 103.34, decimals: 2, unit: '亿元', note: '全部合同额 121.34 亿', icon: 'DocumentChecked' },
    { key: 'new-contracts-2026', label: '2026年新签合同额', value: 51.10, decimals: 2, unit: '亿元', note: '今年新签项目的合同总量', icon: 'TrendCharts' },
    { key: 'completed-output', label: '已完工产值', value: 47.52, decimals: 2, unit: '亿元', note: '在建项目：合同额 × 形象进度%', icon: 'DataAnalysis' },
    { key: 'construction-completion', label: '在建完成度', value: 46, decimals: 0, unit: '%', note: '全部完成产值 46.5%', icon: 'PieChart' }
  ],
  [
    { key: 'risk-warning-projects', label: '风险预警项目', value: 68, decimals: 0, unit: '个', change: '占比 45%', note: '高风险 45 个', status: 'warning', icon: 'Warning' },
    { key: 'completion-contract-risk', label: '涉及竣工合同额', value: 54.70, decimals: 2, unit: '亿元', note: '高风险总额 30.28 亿', icon: 'Coin' },
    { key: 'medium-risk-projects', label: '中风险项目', value: 23, decimals: 0, unit: '个', note: '占风险预警项目 33.8%', icon: 'OfficeBuilding' },
    { key: 'warning-types', label: '预警类型', value: 7, decimals: 0, unit: '类', note: '预警事项共 104 条', icon: 'Bell' }
  ]
]
const metrics = metricGroups.flat()
const displayValues = ref(Object.fromEntries(metrics.map(item => [item.key, 0])))
const formatMetric = item => displayValues.value[item.key].toFixed(item.decimals)
let metricFrame
let metricRepeatTimer
const startMetricCycle = () => {
  cancelAnimationFrame(metricFrame)
  clearTimeout(metricRepeatTimer)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    displayValues.value = Object.fromEntries(metrics.map(item => [item.key, item.value]))
    return
  }
  const start = performance.now()
  const duration = 1600
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    displayValues.value = Object.fromEntries(metrics.map(item => [item.key, item.value * eased]))
    if (progress < 1) metricFrame = requestAnimationFrame(tick)
    else metricRepeatTimer = setTimeout(startMetricCycle, 3000)
  }
  metricFrame = requestAnimationFrame(tick)
}
const cockpitLinks = [
  { label: '市场经营', path: '/market/cockpit', icon: 'TrendCharts', tone: 'blue' },
  { label: '生产履约', path: '/delivery/cockpit', icon: 'Management', tone: 'cyan' },
  { label: '商务采购', path: '/commercial/cockpit', icon: 'ShoppingCart', tone: 'violet' },
  { label: '设计管理', path: '/design/cockpit', icon: 'Brush', tone: 'green' },
  { label: '片区管理', path: '/region/cockpit', icon: 'Location', tone: 'orange' }
]
const warningPanels = [
  { id: 'payment', title: '合同付款预警', icon: 'Wallet', total: 12, counts: { red: 3, yellow: 5, green: 4 }, items: [
    { name: '星桥城市中心区酒店项目', meta: '应付节点已逾期 12 天', level: 'red' },
    { name: '师大东路站 TOD 项目', meta: '付款审批待完成', level: 'yellow' },
    { name: '西岸艺术中心', meta: '本期付款正常', level: 'green' }
  ]},
  { id: 'material', title: '材料采购预警', icon: 'Box', total: 10, counts: { red: 2, yellow: 4, green: 4 }, items: [
    { name: '石材供应合同', meta: '到货延期 8 天', level: 'red' },
    { name: '铝板采购订单', meta: '库存低于安全值', level: 'yellow' },
    { name: '五金配件订单', meta: '供应正常', level: 'green' }
  ]},
  { id: 'design', title: '设计进度预警', icon: 'Brush', total: 9, counts: { red: 1, yellow: 4, green: 4 }, items: [
    { name: '产业园区施工图设计', meta: '关键节点滞后 7 天', level: 'red' },
    { name: '城市更新项目深化设计', meta: '待业主确认方案', level: 'yellow' },
    { name: '办公楼精装设计', meta: '进度正常', level: 'green' }
  ]},
  { id: 'construction', title: '施工进度预警', icon: 'Management', total: 11, counts: { red: 4, yellow: 3, green: 4 }, items: [
    { name: '国际博览中心项目', meta: '总体进度滞后 5%', level: 'red' },
    { name: '人才公寓工程', meta: '关键工序存在偏差', level: 'yellow' },
    { name: '科创产业园项目', meta: '施工进度正常', level: 'green' }
  ]}
]
const filters = reactive({ payment: 'all', material: 'all', design: 'all', construction: 'all' })
const trendVisible = reactive({ bar: true, line: true })
const regionWarnings = [
  { label: '华东', red: 3, yellow: 5, green: 7 }, { label: '华北', red: 2, yellow: 4, green: 6 },
  { label: '华南', red: 2, yellow: 3, green: 5 }, { label: '华中', red: 1, yellow: 3, green: 4 },
  { label: '西部', red: 2, yellow: 2, green: 4 }
]
const warningTypes = [{ label: '合同付款', value: 12, color: '#4aa8ff' }, { label: '材料采购', value: 10, color: '#55d6bd' }, { label: '设计进度', value: 9, color: '#8d8bff' }, { label: '施工进度', value: 11, color: '#f3b95f' }]
const pieBackground = computed(() => {
  let start = 0
  const stops = warningTypes.map(item => { const end = start + (item.value / 42) * 100; const stop = `${item.color} ${start}% ${end}%`; start = end; return stop })
  return `conic-gradient(${stops.join(',')})`
})
const syncFullscreen = () => { isFullscreen.value = Boolean(document.fullscreenElement) }
const toggleFullscreen = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.value.requestFullscreen() } catch { isFullscreen.value = false } }
const openCockpit = async (path) => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
  } catch { /* 浏览器不允许全屏时仍正常跳转 */ }
  await router.push(path)
}
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  syncFullscreen()
  startMetricCycle()
  clockTimer = setInterval(() => { now.value = new Date() }, 1000)
  document.addEventListener('keydown', onDrillKeydown)
})
const onDrillKeydown = event => { if (event.key === 'Escape' && drillStack.value.length) closeDrill() }
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  cancelAnimationFrame(metricFrame)
  clearTimeout(metricRepeatTimer)
  clearInterval(clockTimer)
  document.removeEventListener('keydown', onDrillKeydown)
})
</script>
<style scoped>
.leader-cockpit { --line: rgba(136,186,237,.16); color: #edf5ff; }.leader-cockpit:fullscreen, .leader-cockpit.is-fullscreen { overflow: auto; padding: 26px; background: #071a31; }
.leader-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 20px; }.module-label { color: #69b8ff; font-size: 12px; letter-spacing: 1px; }h1 { margin: 13px 0 9px; color: #eff7ff; font-size: 26px; font-weight: 600; }.leader-heading p { margin: 0 0 25px; color: #8da8c6; font-size: 13px; }.heading-actions { display: flex; align-items: center; gap: 10px; padding-bottom: 25px; white-space: nowrap; }.date-label,.fullscreen-button { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border: 1px solid rgba(99,170,235,.18); border-radius: 9px; color: #9fc5e7; background: rgba(43,134,214,.09); font-size: 11px; }.fullscreen-button { cursor: pointer; }.fullscreen-button:hover { border-color: #3c9df4; color: #dff0ff; }
.leader-cockpit:fullscreen .fullscreen-heading, .leader-cockpit.is-fullscreen .fullscreen-heading { display: grid; grid-template-columns: minmax(190px,1fr) auto minmax(190px,1fr); align-items: center; min-height: 78px; margin: -26px -26px 18px; padding: 12px 26px; border-bottom: 1px solid rgba(80,160,230,.22); background: linear-gradient(90deg, rgba(8,29,54,.96), rgba(13,45,79,.94) 50%, rgba(8,29,54,.96)); box-shadow: 0 10px 30px rgba(0,8,20,.22); }.fullscreen-clock { display: grid; gap: 2px; }.clock-date { color: #79a6cf; font-size: 11px; letter-spacing: .5px; }.clock-time { color: #eaf5ff; font-size: 24px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: 1px; line-height: 1.15; }.fullscreen-title { display: flex; align-items: center; justify-content: center; gap: 18px; }.fullscreen-title h1 { margin: 0; color: #dff2ff; font-size: 24px; font-weight: 600; letter-spacing: 3px; text-shadow: 0 0 18px rgba(74,166,245,.45); white-space: nowrap; }.title-wing { position: relative; width: 72px; height: 1px; background: linear-gradient(90deg, transparent, #55b6f4); }.title-wing::after { position: absolute; top: -2px; right: 0; width: 5px; height: 5px; border-radius: 50%; background: #7bd0ff; box-shadow: 0 0 9px #55b6f4; content: ''; }.title-wing.right { transform: rotate(180deg); }.fullscreen-heading .heading-actions { justify-self: end; padding-bottom: 0; }
.glass-card { border: 1px solid var(--line); border-radius: 15px; background: linear-gradient(140deg, rgba(17,43,75,.8), rgba(10,29,54,.83)); box-shadow: 0 13px 34px rgba(0,9,23,.22), inset 0 1px rgba(255,255,255,.045); backdrop-filter: blur(18px); }
.metric-groups { display: grid; gap: 10px; margin-bottom: 14px; }.metric-group { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 10px; }.metric-group:nth-child(n+2) { grid-template-columns: repeat(4,minmax(0,1fr)); }.top-metric { min-width: 0; padding: 10px 14px; }.metric-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: #a0b7d0; font-size: 11px; }.metric-icon { display: grid; place-items: center; flex: 0 0 26px; width: 26px; height: 26px; border-radius: 8px; font-size: 14px; }.tone-0 { color: #71c2ff; background: rgba(38,144,243,.15); }.tone-1 { color: #6bd8ea; background: rgba(58,192,208,.14); }.tone-2 { color: #aba9ff; background: rgba(135,123,255,.14); }.tone-3 { color: #67d9ad; background: rgba(59,193,135,.14); }.tone-4 { color: #f0c47f; background: rgba(224,164,70,.14); }.metric-number { display: flex; align-items: baseline; gap: 5px; margin-top: 6px; }.metric-number strong { color: #f2f7ff; font-size: 24px; font-weight: 600; letter-spacing: -.5px; }.metric-number em { color: #8fa9c4; font-size: 11px; font-style: normal; }.metric-note { display: flex; align-items: baseline; gap: 8px; margin-top: 3px; font-size: 10px; line-height: 1.5; }.metric-note .good { color: #66d7ae; }.metric-note .neutral { color: #8db6dc; }.metric-note .warning { color: #f1c25e; }.metric-note small { min-width: 0; color: #809ab8; font-size: 9px; }
.leader-main-grid { display: grid; grid-template-columns: minmax(260px,.9fr) minmax(540px,1.7fr) minmax(260px,.9fr); gap: 14px; margin-bottom: 14px; }.warning-column { display: grid; gap: 14px; }.warning-panel { min-width: 0; padding: 15px 15px 11px; }.section-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 13px; }.section-head h2 { margin: 0; color: #eaf3ff; font-size: 13px; font-weight: 600; }.section-head p { margin: 5px 0 0; color: #7f9aba; font-size: 9px; }.count-pill { padding: 4px 7px; border: 1px solid rgba(99,170,235,.18); border-radius: 20px; color: #8dc7f7; background: rgba(43,134,214,.1); font-size: 9px; white-space: nowrap; }
.map-card { min-width: 0; padding: 17px 18px; }.cockpit-links { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 8px; margin-bottom: 13px; }.cockpit-links button { display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; padding: 10px 6px; border: 1px solid rgba(92,158,220,.2); border-radius: 9px; color: #bdd8f2; background: rgba(39,114,184,.1); font-size: 10px; cursor: pointer; transition: .18s; }.cockpit-links button:hover { transform: translateY(-2px); border-color: #45a8f5; background: rgba(43,139,222,.2); box-shadow: 0 7px 16px rgba(0,0,0,.18); }.cockpit-links b { color: #6f9cc5; font-size: 9px; }.cockpit-links .cyan { color: #7edfd4; }.cockpit-links .violet { color: #b5b1ff; }.cockpit-links .green { color: #81dbb8; }.cockpit-links .orange { color: #f0c47f; }
.bottom-charts { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 16px; }.chart-card { min-width: 0; padding: 17px 18px; }.chart-legend { display: flex; gap: 10px; }.chart-legend button { display: flex; align-items: center; gap: 5px; padding: 0; border: 0; color: #91abc8; background: none; font-size: 9px; cursor: pointer; }.chart-legend button.muted { opacity: .35; }.chart-legend i { width: 7px; height: 7px; border-radius: 2px; }.chart-legend i.blue { background: #37a8ff; }.chart-legend i.cyan { background: #52d2c2; }
.stacked-bars { display: grid; gap: 14px; padding-top: 6px; }.stacked-row { display: flex; align-items: center; gap: 9px; color: #9cb5ce; font-size: 10px; }.stacked-row > span { flex: 0 0 30px; }.stacked-track { display: flex; flex: 1; height: 9px; overflow: hidden; border-radius: 8px; background: rgba(255,255,255,.05); }.stacked-track i { height: 100%; }.red { background: #ec6767; }.yellow { background: #f1c25e; }.green { background: #55c99b; }.stacked-row strong { flex: 0 0 20px; color: #dceaff; font-size: 10px; text-align: right; }.level-legend { display: flex; justify-content: center; gap: 14px; margin-top: 20px; color: #809ab8; font-size: 9px; }.level-legend span { display: flex; align-items: center; gap: 5px; }.level-legend i { width: 6px; height: 6px; border-radius: 50%; }
.pie-layout { display: flex; align-items: center; justify-content: center; gap: 20px; min-height: 205px; }.pie { display: grid; place-items: center; flex: 0 0 148px; width: 148px; height: 148px; border-radius: 50%; box-shadow: 0 0 24px rgba(35,146,237,.12); }.pie > div { display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: #0c2645; }.pie strong { color: #eef6ff; font-size: 25px; }.pie span { color: #7f9cba; font-size: 9px; }.pie-legend { display: grid; gap: 10px; }.pie-legend > div { display: flex; justify-content: space-between; gap: 15px; color: #96afc9; font-size: 10px; }.pie-legend span { display: flex; align-items: center; gap: 6px; }.pie-legend i { width: 7px; height: 7px; border-radius: 2px; }.pie-legend strong { color: #dceaff; font-size: 10px; }
.leader-cockpit { --line: rgba(83, 171, 247, .24); background: radial-gradient(ellipse at 50% 0%, rgba(21, 104, 180, .12), transparent 48%); }
.heading-copy h1 { background: linear-gradient(100deg, #f4f9ff 12%, #a6d9ff 76%, #72c6ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.leader-cockpit .glass-card { background: linear-gradient(145deg, rgba(18, 52, 88, .84), rgba(8, 28, 53, .92)); border-color: rgba(91, 167, 230, .2); box-shadow: 0 14px 34px rgba(0, 9, 23, .2), inset 0 1px rgba(180, 222, 255, .06); transition: border-color .2s ease, box-shadow .2s ease; }
.leader-cockpit .glass-card:hover { border-color: rgba(83, 181, 255, .42); box-shadow: 0 16px 38px rgba(0, 9, 23, .27), 0 0 22px rgba(35, 139, 229, .08), inset 0 1px rgba(180, 222, 255, .08); }
.top-metric:nth-child(5n + 1) { background: linear-gradient(145deg, rgba(18, 69, 116, .72), rgba(8, 31, 58, .92)); }
.top-metric:nth-child(5n + 2) { background: linear-gradient(145deg, rgba(15, 73, 88, .58), rgba(8, 31, 58, .92)); }
.top-metric:nth-child(5n + 3) { background: linear-gradient(145deg, rgba(48, 57, 112, .58), rgba(8, 31, 58, .92)); }
.top-metric:nth-child(5n + 4) { background: linear-gradient(145deg, rgba(19, 79, 75, .55), rgba(8, 31, 58, .92)); }
.top-metric:nth-child(5n) { background: linear-gradient(145deg, rgba(93, 67, 34, .43), rgba(8, 31, 58, .92)); }
.metric-number strong { text-shadow: 0 0 18px rgba(91, 187, 255, .18); }
.top-metric.drill-trigger { position: relative; cursor: pointer; outline: none; }.top-metric.drill-trigger::after { position: absolute; right: 10px; bottom: 8px; color: #4f86b5; content: '查看构成 ↗'; font-size: 8px; opacity: 0; transition: opacity .18s; }.top-metric.drill-trigger:hover::after,.top-metric.drill-trigger:focus-visible::after { opacity: 1; }.top-metric.drill-trigger:hover { border-color: rgba(83,181,255,.62); }.chart-card.drill-trigger { cursor: pointer; }.stacked-row { cursor: pointer; }.stacked-row:hover > span { color: #dcefff; }.pie-legend > div { cursor: pointer; }.pie-legend > div:hover { color: #dcefff; }.section-head [role="button"] { cursor: pointer; outline: none; }.section-head [role="button"]:hover h2 { color: #7bd5ff; }
.warning-panel { background-image: linear-gradient(135deg, rgba(30, 89, 132, .12), transparent 62%); }
.footer-note { padding-top: 17px; color: #587493; text-align: center; font-size: 9px; }.footer-note span { padding: 0 4px; }
@media (max-width: 1400px) { .leader-main-grid { grid-template-columns: minmax(230px,1fr) minmax(480px,1.7fr); }.warning-column:last-child { grid-column: 1 / -1; grid-template-columns: repeat(2,minmax(0,1fr)); }.bottom-charts { grid-template-columns: 1fr 1fr; }.wide-chart { grid-column: 1 / -1; } }
@media (max-width: 1200px) { .metric-group, .metric-group:nth-child(n+2) { grid-template-columns: repeat(3,minmax(0,1fr)); } }
@media (max-width: 900px) { .leader-main-grid { grid-template-columns: 1fr; }.warning-column:last-child { grid-column: auto; }.leader-heading { align-items: flex-start; flex-direction: column; }.heading-actions { padding-bottom: 0; }.metric-group, .metric-group:nth-child(n+2) { grid-template-columns: repeat(2,minmax(0,1fr)); }.bottom-charts { grid-template-columns: 1fr; }.wide-chart { grid-column: auto; } }
@media (max-width: 900px) { .leader-cockpit:fullscreen .fullscreen-heading, .leader-cockpit.is-fullscreen .fullscreen-heading { grid-template-columns: 1fr auto; gap: 10px; }.fullscreen-clock { grid-column: 1; grid-row: 1; }.fullscreen-heading .heading-actions { grid-column: 2; grid-row: 1; }.fullscreen-title { grid-column: 1 / -1; grid-row: 2; }.fullscreen-title h1 { font-size: 20px; letter-spacing: 2px; }.title-wing { width: 42px; } }
@media (max-width: 560px) { .heading-actions { flex-wrap: wrap; }.date-label { display: none; }.cockpit-links { grid-template-columns: repeat(2,minmax(0,1fr)); }.warning-column:last-child { grid-template-columns: 1fr; }.china-map { height: 350px; }.pie-layout { flex-direction: column; } }
</style>
