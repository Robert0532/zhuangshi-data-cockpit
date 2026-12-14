<template>
  <MarketCockpit v-if="route.meta.moduleTitle === '市场经营' && route.meta.title === '驾驶舱'" />
  <CommercialCockpit v-else-if="route.meta.moduleTitle === '商务采购' && route.meta.title === '驾驶舱'" />
  <CommercialProjectLedger v-else-if="route.meta.moduleTitle === '商务采购' && route.meta.title === '数据填报'" />
  <DesignCockpit v-else-if="route.meta.moduleTitle === '设计管理' && route.meta.title === '驾驶舱'" />
  <DeliveryCockpit v-else-if="route.meta.moduleTitle === '生产履约' && route.meta.title === '驾驶舱'" />
  <RegionCockpit v-else-if="route.meta.moduleTitle === '片区管理' && route.meta.title === '驾驶舱'" />
  <LeaderCockpit v-else-if="route.path === '/leadership'" />
  <section v-else>
    <div class="module-label">中建装饰公司 · {{ route.meta.moduleTitle }}</div>
    <h1>{{ title }}</h1>
    <p class="intro">{{ isReport ? '集中管理本模块的业务数据填报。' : '汇聚业务数据，呈现经营管理运行情况。' }}</p>
    <article class="glass-card business-empty">
      <div class="empty-icon"><el-icon><EditPen v-if="isReport" /><DataAnalysis v-else /></el-icon></div>
      <h2>{{ isReport ? '暂无填报表单' : '暂无展示数据' }}</h2>
      <p>{{ isReport ? '填报表单尚未配置，配置完成后可在此录入和管理数据。' : '业务指标和数据源尚未配置，配置完成后将在此展示。' }}</p>
    </article>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MarketCockpit from './MarketCockpit.vue'
import CommercialCockpit from './CommercialCockpit.vue'
import CommercialProjectLedger from './CommercialProjectLedger.vue'
import DesignCockpit from './DesignCockpit.vue'
import DeliveryCockpit from './DeliveryCockpit.vue'
import RegionCockpit from './RegionCockpit.vue'
import LeaderCockpit from './LeaderCockpit.vue'
const route = useRoute()
const isReport = computed(() => route.meta.title === '数据填报')
const title = computed(() => route.meta.moduleTitle === route.meta.title
  ? route.meta.title : `${route.meta.moduleTitle} · ${route.meta.title}`)
</script>
<style scoped>
.module-label { color: #69b8ff; font-size: 12px; letter-spacing: 1px; }
h1 { margin: 14px 0 10px; color: #eff7ff; font-size: 26px; }
.intro { color: #8da8c6; font-size: 13px; margin-bottom: 28px; }
.business-empty { padding: 72px 24px; text-align: center; border: 1px solid rgba(115, 177, 239, .16); border-radius: 20px; background: linear-gradient(135deg, rgba(23, 64, 108, .4), rgba(10, 31, 57, .65)); }
.empty-icon { display: grid; place-items: center; margin: 0 auto 22px; width: 68px; height: 68px; border-radius: 20px; color: #63b8ff; background: rgba(37, 135, 235, .14); font-size: 30px; }
h2 { color: #dcecff; font-size: 18px; font-weight: 600; }
.business-empty p { color: #829fbd; font-size: 13px; line-height: 1.8; }
</style>
