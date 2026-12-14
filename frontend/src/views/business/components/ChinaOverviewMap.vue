<template>
  <div class="china-map">
    <div class="map-blueprint" aria-hidden="true"></div>
    <svg class="map-svg" viewBox="0 0 800 560" role="img" aria-label="全国项目运行分布地图">
      <defs>
        <linearGradient id="province-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1b4b78" />
          <stop offset="100%" stop-color="#102f52" />
        </linearGradient>
        <linearGradient id="flight-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4fd1ff" stop-opacity=".15" />
          <stop offset="55%" stop-color="#77dcff" stop-opacity=".9" />
          <stop offset="100%" stop-color="#ffd166" stop-opacity=".25" />
        </linearGradient>
        <filter id="map-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="node-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <g class="province-layer">
        <path
          v-for="item in provinces"
          :key="item.name"
          :d="item.d"
          :fill="item.name === '南海诸岛' ? '#12385a' : provinceFill(item.name)"
          class="province"
          @click="emit('drill', item.name)"
        >
          <title>{{ item.name }}：{{ provinceValue(item.name) }} 个项目</title>
        </path>
      </g>

      <g class="province-labels">
        <text v-for="item in labelProvinces" :key="item.name" :x="item.center[0]" :y="item.center[1]">{{ item.short }}</text>
      </g>

      <g class="flight-layer">
        <path v-for="(item, index) in flightPaths" :key="item.name" :d="item.path" :style="{ animationDelay: `${index * -0.45}s` }" />
      </g>

      <g v-for="(item, index) in nodes" :key="item.name" class="map-node" :transform="`translate(${item.point[0]} ${item.point[1]})`" @click="emit('region', item.name)">
        <circle class="node-ripple" :style="{ animationDelay: `${index * -0.55}s` }" />
        <circle class="node-core" :r="item.value > 25 ? 6 : 4.5" :class="{ major: item.value > 25 }" filter="url(#node-glow)" />
        <text x="11" y="4">{{ item.name }}</text>
        <text x="11" y="17" class="node-value">{{ item.value }} 个项目</text>
      </g>

      <g class="headquarters" :transform="`translate(${headquarters[0]} ${headquarters[1]})`">
        <circle class="hq-ripple" />
        <circle r="6" filter="url(#node-glow)" />
        <text x="12" y="4">总部</text>
      </g>
    </svg>
    <div class="map-caption"><span class="live-dot"></span> 全国项目运行分布</div>
    <div class="map-legend"><span><i class="legend-node"></i>项目区域</span><span><i class="legend-line"></i>总部辐射</span></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import mapProvinces from './china-map-paths.js'
import { projects } from '../project-ledger-data'
const emit = defineEmits(['drill', 'region'])

const project = ([longitude, latitude]) => [((longitude - 73) / 62) * 800, ((54 - latitude) / 36) * 560]
const provinceValues = {
  山东省: 28, 江苏省: 24, 广东省: 22, 浙江省: 19, 四川省: 17, 湖北省: 15, 河南省: 14, 北京市: 12,
  河北省: 11, 福建省: 10, 湖南省: 9, 安徽省: 9, 陕西省: 8, 辽宁省: 8, 江西省: 7, 重庆市: 7,
  云南省: 6, 广西壮族自治区: 6, 山西省: 5, 天津市: 5, 贵州省: 5, 内蒙古自治区: 5, 黑龙江省: 4,
  吉林省: 4, 甘肃省: 4, 新疆维吾尔自治区: 4, 西藏自治区: 3, 青海省: 3, 宁夏回族自治区: 3,
  海南省: 3, 上海市: 8, 台湾省: 0, 香港特别行政区: 0, 澳门特别行政区: 0, 南海诸岛: 0
}
const hotProvinces = new Set(['山东省', '江苏省', '广东省', '浙江省', '四川省', '湖北省', '河南省', '北京市'])
const shortProvince = name => name.replace(/省|市|壮族自治区|回族自治区|维吾尔自治区|特别行政区/g, '')
const actualProvinceValues = Object.fromEntries(mapProvinces.map(item => [item.name, projects.filter(project => project.省份 === shortProvince(item.name)).length]))
Object.assign(provinceValues, actualProvinceValues)
const provinces = computed(() => mapProvinces.map(item => ({ ...item, value: actualProvinceValues[item.name] || 0 })))
const labelProvinces = computed(() => provinces.value.filter(item => hotProvinces.has(item.name)))
const provinceValue = name => provinceValues[name] || 0
const provinceFill = name => {
  if (name === '山东省') return '#c9a53a'
  if (['江苏省', '广东省', '浙江省'].includes(name)) return '#2b8b76'
  if (hotProvinces.has(name)) return '#155e63'
  return 'url(#province-fill)'
}
const headquarters = project([117.12, 36.65])
const nodes = [
  { name: '华北', value: 24, position: [116.4074, 39.9042] },
  { name: '华东', value: 28, position: [121.4737, 31.2304] },
  { name: '华中', value: 18, position: [114.3055, 30.5928] },
  { name: '华南', value: 16, position: [113.2644, 23.1291] },
  { name: '西部', value: 34, position: [108.9398, 34.3416] }
].map(item => ({ ...item, point: project(item.position) }))
const flightPaths = nodes.map(item => {
  const [x, y] = item.point
  const controlX = (headquarters[0] + x) / 2
  const controlY = Math.min(headquarters[1], y) - Math.max(38, Math.abs(x - headquarters[0]) * 0.22)
  return { name: item.name, path: `M ${headquarters[0]} ${headquarters[1]} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` }
})
</script>

<style scoped>
.china-map { position: relative; height: 430px; overflow: hidden; border: 1px solid rgba(76,133,214,.26); border-radius: 12px; background: radial-gradient(ellipse at 49% 56%, rgba(45,112,182,.34), rgba(6,13,26,0) 62%), linear-gradient(180deg, rgba(9,19,38,.72), rgba(5,11,24,.94)); }
.map-blueprint { position: absolute; inset: 0; opacity: .7; background-image: linear-gradient(rgba(79,157,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(79,157,255,.055) 1px, transparent 1px); background-size: 34px 34px; mask-image: radial-gradient(ellipse at center, #000 35%, transparent 82%); }
.map-svg { position: relative; z-index: 1; display: block; width: 100%; height: 100%; padding: 14px 8px 20px; overflow: visible; }
.map-node { cursor: pointer; }.map-node:hover .node-core { stroke: #fff; stroke-width: 2.5; }.province { stroke: rgba(150,198,255,.55); stroke-width: .9; vector-effect: non-scaling-stroke; transition: fill .2s, stroke .2s; cursor: pointer; }
.province:hover { fill: #2f6bb0; stroke: #bfe3ff; stroke-width: 1.4; }
.province-labels text { fill: rgba(232,244,255,.9); font-size: 10px; text-anchor: middle; paint-order: stroke; stroke: rgba(5,15,30,.8); stroke-width: 3px; pointer-events: none; }
.flight-layer path { fill: none; stroke: url(#flight-gradient); stroke-width: 1.2; stroke-dasharray: 5 8; opacity: .72; filter: drop-shadow(0 0 4px rgba(95,196,255,.65)); animation: flight-flow 4s linear infinite; }
.map-node text { fill: #d7eaff; font-size: 10px; paint-order: stroke; stroke: rgba(5,15,30,.9); stroke-width: 3px; }.map-node .node-value { fill: #89a9ca; font-size: 8px; }.node-core { fill: #ff6478; stroke: #fff; stroke-width: 1.2; }.node-core.major { fill: #ffd166; }.node-ripple { fill: none; stroke: #63d7ff; stroke-width: 1; opacity: 0; transform-box: fill-box; transform-origin: center; animation: node-pulse 2.8s ease-out infinite; }.headquarters circle:first-child { fill: none; stroke: #4fd1ff; stroke-width: 1.4; transform-box: fill-box; transform-origin: center; animation: node-pulse 2.6s ease-out infinite; }.headquarters circle:nth-child(2) { fill: #4fd1ff; stroke: #fff; stroke-width: 1.4; }.headquarters text { fill: #bfe9ff; font-size: 10px; paint-order: stroke; stroke: rgba(5,15,30,.9); stroke-width: 3px; }
.map-caption { position: absolute; right: 13px; bottom: 11px; z-index: 2; display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 6px; color: #a8c7e5; background: rgba(5,22,41,.72); font-size: 9px; }.map-caption small { color: #6384a5; }.live-dot { width: 5px; height: 5px; border-radius: 50%; background: #55d4a2; box-shadow: 0 0 7px #55d4a2; }.map-legend { position: absolute; bottom: 12px; left: 13px; z-index: 2; display: flex; gap: 13px; color: #718bab; font-size: 8px; }.map-legend span { display: flex; align-items: center; gap: 5px; }.legend-node { width: 6px; height: 6px; border: 1px solid #fff; border-radius: 50%; background: #ff6478; box-shadow: 0 0 6px #ff6478; }.legend-line { width: 15px; height: 1px; background: linear-gradient(90deg, #4fd1ff, #ffd166); }
@keyframes flight-flow { to { stroke-dashoffset: -52; } }
@keyframes node-pulse { 0% { transform: scale(.6); opacity: .8; } 100% { transform: scale(2.8); opacity: 0; } }
@media (max-width: 560px) { .china-map { height: 350px; }.map-svg { padding: 8px 0 18px; }.map-legend { display: none; } }
@media (prefers-reduced-motion: reduce) { .flight-layer path, .node-ripple, .headquarters circle:first-child { animation: none; }.node-ripple, .headquarters circle:first-child { opacity: .35; } }
</style>
