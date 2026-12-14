<template>
  <article class="glass-card warning-panel">
    <div class="section-head" @click="$emit('open')" role="button" tabindex="0" @keydown.enter="$emit('open')"><div><h2>{{ panel.title }}</h2><p>红色 {{ panel.counts.red }} · 黄色 {{ panel.counts.yellow }} · 绿色 {{ panel.counts.green }}</p></div><span class="count-pill">共 {{ panel.total }} 项</span></div>
    <div class="warning-filters">
      <button v-for="item in options" :key="item.value" :class="{ active: filter === item.value }" @click="$emit('filter', item.value)"><i v-if="item.value !== 'all'" :class="item.value"></i>{{ item.label }}</button>
    </div>
    <div class="warning-list" :class="{ 'is-scrolling': filteredItems.length > 1 }">
      <div class="warning-list-track">
        <div v-for="(item, index) in scrollingItems" :key="`${item.name}-${index}`" class="warning-item" :class="item.level" role="button" tabindex="0" @click="$emit('drill', item)" @keydown.enter="$emit('drill', item)">
          <span class="level-dot"></span><div><strong>{{ item.name }}</strong><small>{{ item.meta }}</small></div><el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </div>
  </article>
</template>
<script setup>
import { computed } from 'vue'
const props = defineProps({ panel: { type: Object, required: true }, filter: { type: String, default: 'all' } })
defineEmits(['filter', 'drill', 'open'])
const options = [{ label: '全部', value: 'all' }, { label: '红', value: 'red' }, { label: '黄', value: 'yellow' }, { label: '绿', value: 'green' }]
const filteredItems = computed(() => props.filter === 'all' ? props.panel.items : props.panel.items.filter(item => item.level === props.filter))
const scrollingItems = computed(() => filteredItems.value.length > 1 ? [...filteredItems.value, ...filteredItems.value] : filteredItems.value)
</script>
<style scoped>
.section-head { cursor: pointer; outline: none; }.section-head:hover h2 { color: #7bd5ff; }.warning-item { cursor: pointer; }.warning-item:hover strong { color: #e0f1ff; }.warning-panel { min-width: 0; padding: 15px 15px 11px; }.section-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 11px; }.section-head h2 { margin: 0; color: #eaf3ff; font-size: 13px; font-weight: 600; }.section-head p { margin: 5px 0 0; color: #7f9aba; font-size: 9px; }.count-pill { padding: 4px 7px; border: 1px solid rgba(99,170,235,.18); border-radius: 20px; color: #8dc7f7; background: rgba(43,134,214,.1); font-size: 9px; white-space: nowrap; }
.warning-filters { display: flex; gap: 5px; margin-bottom: 8px; }.warning-filters button { display: flex; align-items: center; gap: 4px; padding: 4px 7px; border: 1px solid rgba(111,158,205,.14); border-radius: 6px; color: #7896b5; background: rgba(255,255,255,.02); font-size: 9px; cursor: pointer; }.warning-filters button.active { border-color: rgba(67,158,237,.45); color: #bcdfff; background: rgba(40,130,211,.16); }.warning-filters i { width: 5px; height: 5px; border-radius: 50%; }.warning-filters .red { background: #ec6767; }.warning-filters .yellow { background: #f1c25e; }.warning-filters .green { background: #55c99b; }
.warning-list { display: grid; overflow: hidden; }.warning-list.is-scrolling { height: 132px; }.warning-list-track { display: grid; }.warning-list.is-scrolling .warning-list-track { animation: warning-scroll 12s linear infinite; }.warning-list:hover .warning-list-track { animation-play-state: paused; }.warning-item { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 0; border-top: 1px solid rgba(140,180,222,.08); }
@keyframes warning-scroll { from { transform: translateY(0); } to { transform: translateY(-50%); } }
@media (prefers-reduced-motion: reduce) { .warning-list.is-scrolling { height: auto; }.warning-list.is-scrolling .warning-list-track { animation: none; }.warning-list-track .warning-item:nth-child(n+4) { display: none; } }.level-dot { flex: 0 0 6px; width: 6px; height: 6px; border-radius: 50%; }.warning-item.red .level-dot { background: #ec6767; box-shadow: 0 0 7px rgba(236,103,103,.5); }.warning-item.yellow .level-dot { background: #f1c25e; box-shadow: 0 0 7px rgba(241,194,94,.45); }.warning-item.green .level-dot { background: #55c99b; box-shadow: 0 0 7px rgba(85,201,155,.45); }.warning-item > div { min-width: 0; flex: 1; }.warning-item strong,.warning-item small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.warning-item strong { color: #bad0e7; font-size: 10px; font-weight: 500; }.warning-item small { margin-top: 3px; color: #6f8dab; font-size: 8px; }.warning-item :deep(.el-icon) { color: #4d7194; font-size: 10px; }
</style>
