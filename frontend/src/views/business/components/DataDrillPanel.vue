<template>
  <div v-if="entry" class="drill-mask" @click.self="$emit('close')">
    <aside class="drill-panel" role="dialog" aria-modal="true" aria-labelledby="drill-title">
      <header class="drill-header">
        <div class="drill-title-row">
          <button v-if="stack.length > 1" type="button" class="back-button" @click="$emit('back')"><el-icon><Back /></el-icon>返回</button>
          <span class="drill-kicker">数据溯源 · DATA DRILL</span>
          <button type="button" class="close-button" title="关闭" @click="$emit('close')"><el-icon><Close /></el-icon></button>
        </div>
        <h2 id="drill-title">{{ entry.title }}</h2>
        <div class="drill-value"><strong>{{ entry.displayValue ?? entry.value }}</strong><span>{{ entry.unit }}</span><small>{{ entry.note }}</small></div>
      </header>
      <div class="drill-body">
        <section class="drill-section">
          <h3>统计口径</h3>
          <p>{{ entry.description }}</p>
          <div class="formula">{{ entry.formula }}</div>
        </section>
        <section v-if="entry.breakdown?.length" class="drill-section">
          <h3>构成分解 <span>点击继续下钻</span></h3>
          <button v-for="part in entry.breakdown" :key="part.label" type="button" class="breakdown-row" @click="$emit('drill', part)">
            <div><span>{{ part.label }}</span><strong>{{ part.displayValue ?? part.value }} {{ part.unit }}</strong></div>
            <div class="breakdown-track"><i :style="{ width: `${Math.min(100, part.value / entry.breakdownTotal * 100)}%` }"></i></div>
            <small>{{ (part.value / entry.breakdownTotal * 100).toFixed(1) }}%<b>查看明细 →</b></small>
          </button>
        </section>
        <section class="drill-section">
          <h3>明细清单 <span>{{ entry.rows.length }} 条</span></h3>
          <div v-if="entry.rows.length" class="detail-list">
            <button v-for="(row, index) in entry.rows" :key="`${row.name}-${index}`" type="button" class="detail-row" @click="$emit('project', row)">
              <span class="detail-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <div><strong>{{ row.name }}</strong><small>{{ row.meta }}</small></div>
              <b>{{ row.value }}</b><el-icon><ArrowRight /></el-icon>
            </button>
          </div>
          <div v-else class="drill-empty">当前口径下暂无明细记录</div>
        </section>
        <p class="drill-footnote">数据快照：2026年12月 · 项目明细关联现有台账，点击行可打开项目档案。</p>
      </div>
    </aside>
  </div>
</template>
<script setup>
defineProps({ entry: { type: Object, default: null }, stack: { type: Array, default: () => [] } })
defineEmits(['close', 'back', 'drill', 'project'])
</script>
<style scoped>
.drill-mask { position: fixed; inset: 0; z-index: 3000; display: flex; justify-content: flex-end; background: rgba(2, 10, 22, .58); backdrop-filter: blur(3px); }
.drill-panel { display: flex; flex-direction: column; width: min(510px, 94vw); height: 100%; border-left: 1px solid rgba(82, 169, 240, .35); color: #eaf4ff; background: linear-gradient(160deg, #0d2948, #071a31 72%); box-shadow: -18px 0 55px rgba(0, 5, 16, .45); animation: panel-in .22s ease-out; }
.drill-header { padding: 20px 22px 17px; border-bottom: 1px solid rgba(99, 170, 235, .16); background: linear-gradient(120deg, rgba(29, 94, 151, .24), transparent); }
.drill-title-row { display: flex; align-items: center; gap: 12px; }.drill-kicker { flex: 1; color: #68b8f6; font-size: 10px; letter-spacing: 1.4px; }.back-button,.close-button { display: inline-flex; align-items: center; gap: 4px; padding: 5px 8px; border: 1px solid rgba(99,170,235,.2); border-radius: 6px; color: #a8cbe9; background: rgba(43,134,214,.1); font-size: 10px; cursor: pointer; }.close-button { padding: 5px; }.drill-header h2 { margin: 14px 0 10px; font-size: 21px; font-weight: 600; }.drill-value { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; }.drill-value strong { color: #7bd5ff; font-size: 31px; font-weight: 600; }.drill-value > span { color: #8eabc8; font-size: 12px; }.drill-value small { flex-basis: 100%; color: #7898b8; font-size: 10px; }
.drill-body { flex: 1; overflow-y: auto; padding: 18px 22px 26px; }.drill-section { margin-bottom: 23px; }.drill-section h3 { display: flex; justify-content: space-between; margin: 0 0 11px; color: #d6e9fb; font-size: 12px; font-weight: 600; }.drill-section h3 span { color: #6689aa; font-size: 9px; font-weight: 400; }.drill-section p { margin: 0; color: #8daac8; font-size: 11px; line-height: 1.8; }.formula { margin-top: 9px; padding: 9px 11px; border-left: 2px solid #3b9fe9; border-radius: 0 6px 6px 0; color: #9dbddb; background: rgba(41, 117, 182, .1); font-family: Consolas, monospace; font-size: 10px; line-height: 1.7; }
.breakdown-row { display: block; width: 100%; margin-bottom: 9px; padding: 11px 12px; border: 1px solid rgba(99,170,235,.14); border-radius: 9px; color: #b9d2e9; background: rgba(36, 102, 161, .08); text-align: left; cursor: pointer; }.breakdown-row:hover { border-color: rgba(75,170,246,.5); background: rgba(41,126,199,.16); }.breakdown-row > div:first-child { display: flex; justify-content: space-between; font-size: 11px; }.breakdown-row strong { color: #dcefff; font-size: 11px; }.breakdown-track { height: 4px; margin: 9px 0 6px; overflow: hidden; border-radius: 4px; background: rgba(255,255,255,.06); }.breakdown-track i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #2d83d6, #62d4e5); }.breakdown-row small { display: flex; justify-content: space-between; color: #6e91b2; font-size: 9px; }.breakdown-row small b { color: #62b9f6; font-weight: 400; }
.detail-list { display: grid; gap: 7px; }.detail-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px; border: 1px solid rgba(99,170,235,.11); border-radius: 8px; color: #a9c6e0; background: rgba(255,255,255,.018); text-align: left; cursor: pointer; }.detail-row:hover { border-color: rgba(75,170,246,.42); background: rgba(41,126,199,.12); }.detail-index { color: #4f789d; font-size: 9px; }.detail-row > div { flex: 1; min-width: 0; }.detail-row strong,.detail-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.detail-row strong { color: #c6ddf2; font-size: 10px; font-weight: 500; }.detail-row small { margin-top: 4px; color: #6d8dab; font-size: 9px; }.detail-row > b { color: #86c9f5; font-size: 10px; white-space: nowrap; }.detail-row :deep(.el-icon) { color: #51799b; font-size: 10px; }.drill-empty { padding: 24px; color: #6f8eab; text-align: center; font-size: 11px; }.drill-footnote { color: #537493; font-size: 9px; line-height: 1.7; }
@keyframes panel-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
@media (max-width: 560px) { .drill-header,.drill-body { padding-left: 16px; padding-right: 16px; }.drill-panel { width: 100vw; } }
@media (prefers-reduced-motion: reduce) { .drill-panel { animation: none; } }
</style>
