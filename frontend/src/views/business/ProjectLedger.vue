<template>
  <section ref="root" class="project-ledger" :class="{ 'is-fullscreen': isFullscreen }">
    <header class="ledger-heading">
      <div>
        <div class="module-label">中建装饰公司 · 项目过程管控</div>
        <h1>在建项目台账</h1>
        <p>全量项目明细与多维度检索，点击任意项目查看档案、进度、人员和风险预警。</p>
      </div>
      <div class="heading-actions">
        <span class="snapshot-badge">数据快照：{{ projectLedgerMeta.生成时间 }}</span>
        <button type="button" class="header-button" @click="backToLeader"><el-icon><Back /></el-icon>返回总仓</button>
        <button type="button" class="header-button" @click="toggleFullscreen"><el-icon><FullScreen v-if="!isFullscreen" /><Aim v-else /></el-icon>{{ isFullscreen ? '退出全屏' : '全屏' }}</button>
      </div>
    </header>

    <div class="ledger-note">
      <el-icon><InfoFilled /></el-icon>
      <span>全部 <b>{{ projects.length }}</b> 个在建类项目明细。进度由填报表自由文本中的百分比自动抽取，未填报的显示“未填报”；当前口径：{{ projectLedgerMeta.统计口径 }}。</span>
    </div>

    <section class="filter-bar glass-card" aria-label="项目台账筛选">
      <div class="search-box">
        <el-icon><Search /></el-icon>
        <input v-model="keyword" type="text" autocomplete="off" spellcheck="false" placeholder="搜索项目 / 城市 / 经理部 / 项目经理…" />
        <button v-if="keyword" type="button" title="清空搜索" @click="keyword = ''">×</button>
      </div>
      <select v-model="businessUnit" aria-label="按经理部筛选">
        <option value="">全部经理部</option>
        <option v-for="item in businessUnits" :key="item" :value="item">{{ item }}</option>
      </select>
      <select v-model="projectStatus" aria-label="按状态筛选">
        <option value="">全部状态</option>
        <option v-for="item in statuses" :key="item" :value="item">{{ item }}</option>
      </select>
      <select v-model="sortBy" aria-label="项目排序">
        <option value="risk">按风险排序</option>
        <option value="money">按造价排序</option>
        <option value="progress">按进度排序</option>
        <option value="name">按名称排序</option>
      </select>
      <button type="button" class="filter-button" :class="{ active: onlyRisk }" @click="onlyRisk = !onlyRisk">
        <el-icon><Select v-if="onlyRisk" /><Warning v-else /></el-icon>{{ onlyRisk ? '已筛选预警' : '只看有预警' }}
      </button>
      <div class="view-switch" aria-label="视图切换">
        <button type="button" :class="{ active: view === 'table' }" @click="view = 'table'"><el-icon><List /></el-icon>列表</button>
        <button type="button" :class="{ active: view === 'card' }" @click="view = 'card'"><el-icon><Grid /></el-icon>卡片</button>
      </div>
      <span class="result-count">{{ filteredProjects.length }} / {{ projects.length }} 个项目</span>
      <button type="button" class="export-button" @click="exportCsv"><el-icon><Download /></el-icon>导出CSV</button>
    </section>

    <section v-if="view === 'table'" class="table-card glass-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th class="project-column">项目名称</th>
              <th>经理部</th>
              <th>状态</th>
              <th class="number-column">造价(万)</th>
              <th class="number-column">面积</th>
              <th>进度</th>
              <th>计划竣工</th>
              <th>项目经理</th>
              <th>预警</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="project in filteredProjects" :key="`${project.序号}-${project.项目名称}`" class="clickable-row" @click="openProject(project)">
              <td class="project-name">
                <HighlightText :text="project.项目名称" :query="keyword" />
                <div class="project-meta">{{ project.省份 }}{{ project.城市 ? ` · ${project.城市}` : '' }} · {{ project.内外销 || '性质未填' }}</div>
              </td>
              <td><HighlightText :text="project.经理部" :query="keyword" /></td>
              <td><span class="status-tag" :class="statusClass(project.状态)">{{ project.状态 || '未填' }}</span></td>
              <td class="number-cell">{{ formatNumber(project.造价) }}</td>
              <td class="number-cell">{{ formatArea(project.总面积) }}</td>
              <td>
                <div class="progress-cell">
                  <span>{{ project.综合进度 == null ? '未填报' : `${project.综合进度}%` }}</span>
                  <div class="progress-track"><i :class="progressClass(project.综合进度)" :style="{ width: `${Math.min(Math.max(project.综合进度 || 0, 0), 100)}%` }"></i></div>
                </div>
              </td>
              <td>
                <span :class="{ overdue: project.超期天数 > 0 }">{{ project.有效竣工 || '未填' }}</span>
                <small v-if="project.是否延期" class="delay-text">已延期</small>
                <small v-if="project.超期天数 > 0" class="overdue-text">超期 {{ project.超期天数 }} 天</small>
              </td>
              <td><HighlightText :text="project.项目经理 || '空缺'" :query="keyword" /></td>
              <td>
                <div class="warning-tags">
                  <button v-for="alert in project.预警" :key="`${alert.类型}-${alert.说明}`" type="button" :class="alert.级别 === '高' ? 'high' : 'medium'" :title="alert.说明" @click.stop="openProject(project)">{{ alert.类型 }}</button>
                  <span v-if="!project.预警.length" class="muted">—</span>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredProjects.length">
              <td colspan="9">
                <div class="empty-state">
                  <el-icon><Search /></el-icon>
                  <p>没有匹配当前条件的项目</p>
                  <button type="button" @click="resetFilters">清除筛选条件</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-else class="project-card-grid">
      <article v-for="project in filteredProjects" :key="`${project.序号}-${project.项目名称}`" class="project-card glass-card" :class="riskClass(project.最高级别)" @click="openProject(project)">
        <div class="project-card-title"><HighlightText :text="project.项目名称" :query="keyword" /></div>
        <div class="project-card-meta">{{ project.经理部 }} · {{ project.省份 }}{{ project.城市 ? ` ${project.城市}` : '' }}</div>
        <div class="project-card-tags"><span class="status-tag" :class="statusClass(project.状态)">{{ project.状态 || '未填' }}</span><span :class="{ missing: !project.项目经理 }">{{ project.项目经理 || '项目经理空缺' }}</span></div>
        <div class="project-card-stats">
          <div><strong>{{ formatNumber(project.造价) }}</strong><span>造价(万)</span></div>
          <div><strong>{{ project.综合进度 == null ? '—' : `${project.综合进度}%` }}</strong><span>综合进度</span></div>
          <div><strong :class="{ overdue: project.超期天数 > 0 }">{{ project.超期天数 > 0 ? project.超期天数 : '—' }}</strong><span>超期(天)</span></div>
        </div>
        <div class="warning-tags">
          <span v-for="alert in project.预警" :key="`${alert.类型}-${alert.说明}`" :class="alert.级别 === '高' ? 'high' : 'medium'">{{ alert.类型 }}</span>
          <span v-if="!project.预警.length" class="muted">暂无预警</span>
        </div>
      </article>
      <div v-if="!filteredProjects.length" class="empty-state card-empty">
        <el-icon><Search /></el-icon>
        <p>没有匹配当前条件的项目</p>
        <button type="button" @click="resetFilters">清除筛选条件</button>
      </div>
    </section>

    <div v-if="selectedProject" class="drawer-mask" @click.self="closeProject">
      <aside class="project-drawer" role="dialog" aria-modal="true" aria-labelledby="project-drawer-title" @click.stop>
        <header class="drawer-header">
          <div>
            <span class="drawer-kicker">项目档案 · PROJECT FILE</span>
            <h2 id="project-drawer-title">{{ selectedProject.项目名称 }}</h2>
            <p>{{ selectedProject.经理部 }} · {{ selectedProject.省份 }}{{ selectedProject.城市 ? ` ${selectedProject.城市}` : '' }}<span>·</span><span class="status-tag" :class="statusClass(selectedProject.状态)">{{ selectedProject.状态 }}</span></p>
          </div>
          <button type="button" class="drawer-close" title="关闭" @click="closeProject"><el-icon><Close /></el-icon></button>
        </header>
        <nav class="drawer-tabs" aria-label="项目档案页签">
          <button v-for="tab in drawerTabs" :key="tab.key" type="button" :class="{ active: activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.label }}</button>
        </nav>
        <div class="drawer-body">
          <template v-if="activeTab === 'overview'">
            <section class="drawer-section">
              <h3>风险预警 <span>{{ selectedProject.预警.length }} 条</span></h3>
              <div v-if="selectedProject.预警.length" class="alert-list">
                <div v-for="alert in selectedProject.预警" :key="`${alert.类型}-${alert.说明}`" class="alert-item" :class="alert.级别 === '高' ? 'high' : 'medium'"><strong>{{ alert.类型 }}</strong><p>{{ alert.说明 }}</p></div>
              </div>
              <div v-else class="no-alert">暂无预警，当前未识别到风险标签。</div>
            </section>
            <section class="drawer-section">
              <h3>进度概览</h3>
              <div v-for="item in progressItems" :key="item.label" class="drawer-progress">
                <div><span>{{ item.label }}</span><strong>{{ item.value == null ? '未填报' : `${item.value}%` }}</strong></div>
                <div class="progress-track"><i :class="progressClass(item.value)" :style="{ width: `${Math.min(Math.max(item.value || 0, 0), 100)}%` }"></i></div>
              </div>
            </section>
            <section class="drawer-section">
              <h3>关键信息</h3>
              <dl class="info-grid">
                <div><dt>项目经理</dt><dd :class="{ missing: !selectedProject.项目经理 }">{{ selectedProject.项目经理 || '空缺' }}</dd></div>
                <div><dt>有效竣工节点</dt><dd :class="{ overdue: selectedProject.超期天数 > 0 }">{{ selectedProject.有效竣工 || '未填报' }}{{ selectedProject.超期天数 > 0 ? `（超期 ${selectedProject.超期天数} 天）` : '' }}</dd></div>
                <div><dt>质量策划</dt><dd>{{ qualityText(selectedProject.质量策划通过) }}</dd></div>
                <div><dt>样板阶段</dt><dd>{{ sampleText(selectedProject.样板) }}</dd></div>
              </dl>
            </section>
            <section v-if="selectedProject.进度原文" class="drawer-section">
              <h3>形象进度原文</h3>
              <div class="raw-text">{{ selectedProject.进度原文 }}</div>
            </section>
          </template>

          <template v-else-if="activeTab === 'progress'">
            <section class="drawer-section">
              <h3>样板三阶段</h3>
              <div class="sample-stages">
                <div v-for="stage in sampleStages" :key="stage.key" :class="sampleStageClass(selectedProject.样板?.[stage.key])"><strong>{{ stage.label }}</strong><span>{{ selectedProject.样板?.[stage.key] === true ? '已完成' : selectedProject.样板?.[stage.key] === false ? '未完成' : '未填报' }}</span></div>
              </div>
              <div v-if="selectedProject.样板原文" class="raw-text">{{ selectedProject.样板原文 }}</div>
            </section>
            <section class="drawer-section">
              <h3>形象进度（结构化抽取）</h3>
              <dl class="info-grid two-columns">
                <div><dt>综合进度</dt><dd>{{ selectedProject.综合进度 == null ? '未填报' : `${selectedProject.综合进度}%` }}</dd></div>
                <div><dt>外装进度</dt><dd>{{ selectedProject.外装进度 == null ? '—' : `${selectedProject.外装进度}%` }}</dd></div>
                <div><dt>内装进度</dt><dd>{{ selectedProject.内装进度 == null ? '—' : `${selectedProject.内装进度}%` }}</dd></div>
              </dl>
              <div class="raw-text">{{ selectedProject.进度原文 || '（未填报）' }}</div>
            </section>
            <section class="drawer-section">
              <h3>时间节点</h3>
              <dl class="info-grid two-columns">
                <div><dt>计划开工</dt><dd>{{ selectedProject.计划开工 || selectedProject.开工备注 || '—' }}</dd></div>
                <div><dt>计划竣工</dt><dd>{{ selectedProject.计划竣工 || selectedProject.竣工备注 || '未填报' }}</dd></div>
                <div><dt>延期至</dt><dd>{{ selectedProject.延期至 || selectedProject.延期备注 || '—' }}</dd></div>
                <div><dt>有效竣工</dt><dd>{{ selectedProject.有效竣工 || '未填报' }}</dd></div>
              </dl>
            </section>
          </template>

          <template v-else-if="activeTab === 'base'">
            <section class="drawer-section">
              <h3>造价与规模</h3>
              <dl class="info-grid two-columns">
                <div><dt>合同造价</dt><dd>{{ selectedProject.造价 ? `${formatNumber(selectedProject.造价)} 万元` : '未填报' }}</dd></div>
                <div><dt>内外销性质</dt><dd>{{ selectedProject.内外销 || '—' }}</dd></div>
                <div><dt>总建筑面积</dt><dd>{{ selectedProject.总面积 ? `${formatNumber(selectedProject.总面积)} ㎡` : '—' }}</dd></div>
                <div><dt>内装面积</dt><dd>{{ selectedProject.内装面积 ? `${formatNumber(selectedProject.内装面积)} ㎡` : '—' }}</dd></div>
                <div><dt>幕墙面积</dt><dd>{{ selectedProject.幕墙面积 ? `${formatNumber(selectedProject.幕墙面积)} ㎡` : '—' }}</dd></div>
              </dl>
            </section>
            <section class="drawer-section">
              <h3>管理目标</h3>
              <dl class="info-grid two-columns">
                <div><dt>合同质量目标</dt><dd>{{ selectedProject.质量目标 || '—' }}</dd></div>
                <div><dt>总包/公司</dt><dd>{{ selectedProject.总包公司 || '—' }}</dd></div>
                <div><dt>质量策划</dt><dd>{{ qualityText(selectedProject.质量策划通过) }}{{ selectedProject.质量策划原文 ? ` · ${selectedProject.质量策划原文}` : '' }}</dd></div>
                <div><dt>经理部验收</dt><dd>{{ selectedProject.原始状态 || '—' }}</dd></div>
              </dl>
            </section>
            <section v-if="selectedProject.备注 || selectedProject.重点风险" class="drawer-section">
              <h3>备注 / 重点质量风险</h3>
              <div class="raw-text">{{ selectedProject.备注 }}<template v-if="selectedProject.重点风险"><br /><strong>重点风险：</strong>{{ selectedProject.重点风险 }}</template></div>
            </section>
          </template>

          <template v-else>
            <section class="drawer-section">
              <h3>项目经理</h3>
              <dl class="info-grid two-columns">
                <div><dt>姓名</dt><dd :class="{ missing: !selectedProject.项目经理 }">{{ selectedProject.项目经理 || '空缺' }}</dd></div>
                <div><dt>所属经理部</dt><dd>{{ selectedProject.经理部 }}</dd></div>
              </dl>
            </section>
            <section class="drawer-section">
              <h3>项目班子（填报原文）</h3>
              <div class="raw-text">{{ selectedProject.人员原文 || '（未填报）' }}</div>
            </section>
          </template>
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { projectLedgerMeta, projects } from './project-ledger-data'

const router = useRouter()
const route = useRoute()
const root = ref(null)
const isFullscreen = ref(false)
const keyword = ref('')
const businessUnit = ref('')
const projectStatus = ref('')
const sortBy = ref('risk')
const onlyRisk = ref(false)
const view = ref('table')
const selectedProject = ref(null)
const activeTab = ref('overview')

const businessUnits = [...new Set(projects.map(item => item.经理部).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
const statuses = [...new Set(projects.map(item => item.状态).filter(Boolean))]
const drawerTabs = [
  { key: 'overview', label: '概览' },
  { key: 'progress', label: '进度与样板' },
  { key: 'base', label: '基础信息' },
  { key: 'staff', label: '人员' }
]
const sampleStages = [
  { key: '策划', label: '策划' },
  { key: '基层', label: '基层' },
  { key: '面层', label: '面层' }
]

const escapeRegExp = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const HighlightText = defineComponent({
  props: {
    text: { type: [String, Number], default: '' },
    query: { type: String, default: '' }
  },
  setup(props) {
    return () => {
      const text = String(props.text ?? '')
      const tokens = String(props.query || '').toLowerCase().trim().split(/\s+/).filter(Boolean)
      if (!tokens.length) return h('span', text)
      const regex = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi')
      return text.split(regex).map((part, index) => tokens.includes(part.toLowerCase())
        ? h('mark', { class: 'hl', key: index }, part)
        : h('span', { key: index }, part))
    }
  }
})

const filteredProjects = computed(() => {
  const tokens = keyword.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const levelWeight = { 高: 100, 中: 10 }
  const list = projects.filter(project => {
    if (businessUnit.value && project.经理部 !== businessUnit.value) return false
    if (projectStatus.value && project.状态 !== projectStatus.value) return false
    if (onlyRisk.value && !(project.预警数 > 0)) return false
    if (!tokens.length) return true
    const haystack = [project.项目名称, project.省份, project.城市, project.经理部, project.项目经理, project.状态, project.内外销, project.备注, project.重点风险]
      .join(' ').toLowerCase()
    return tokens.every(token => haystack.includes(token))
  })
  return list.sort((a, b) => {
    if (sortBy.value === 'name') return String(a.项目名称).localeCompare(String(b.项目名称), 'zh-Hans-CN')
    if (sortBy.value === 'money') return (b.造价 || 0) - (a.造价 || 0)
    if (sortBy.value === 'progress') return (a.综合进度 ?? 999) - (b.综合进度 ?? 999)
    return (b.预警数 * 10 + (levelWeight[b.最高级别] || 0)) - (a.预警数 * 10 + (levelWeight[a.最高级别] || 0))
  })
})

const progressItems = computed(() => {
  const project = selectedProject.value
  return project ? [
    { label: '综合进度', value: project.综合进度 },
    { label: '外装进度', value: project.外装进度 },
    { label: '内装进度', value: project.内装进度 }
  ] : []
})

const formatNumber = value => value == null ? '—' : Number(value).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
const formatArea = value => value == null ? '—' : value >= 10000 ? `${(value / 10000).toFixed(1)}万㎡` : `${Math.round(value)}㎡`
const statusClass = status => ({
  在施: 'status-active', 新开: 'status-new', 样板: 'status-sample', 中标待进场: 'status-pending',
  收尾: 'status-closing', 完工待验: 'status-checking', 停工: 'status-stopped', 竣工: 'status-done'
}[status] || 'status-other')
const progressClass = value => value == null ? '' : value >= 90 ? 'progress-high' : value < 30 ? 'progress-low' : ''
const riskClass = level => level === '高' ? 'risk-high' : level === '中' ? 'risk-medium' : ''
const qualityText = value => value === true ? '已通过' : value === false ? '未通过' : '未填报'
const sampleText = sample => sampleStages.map(stage => `${stage.label}${sample?.[stage.key] === true ? '✓' : sample?.[stage.key] === false ? '✗' : '—'}`).join(' ')
const sampleStageClass = value => value === true ? 'complete' : value === false ? 'incomplete' : ''

const resetFilters = () => {
  keyword.value = ''
  businessUnit.value = ''
  projectStatus.value = ''
  sortBy.value = 'risk'
  onlyRisk.value = false
}
const openProject = (project, tab = 'overview') => {
  selectedProject.value = project
  activeTab.value = tab
}
const closeProject = () => { selectedProject.value = null }

const exportCsv = () => {
  const rows = [[
    '项目名称', '经理部', '省份', '城市', '状态', '内外销', '造价(万元)', '总面积(㎡)', '综合进度',
    '计划开工', '计划竣工', '延期至', '项目经理', '预警数'
  ]]
  filteredProjects.value.forEach(project => rows.push([
    project.项目名称, project.经理部, project.省份, project.城市, project.状态, project.内外销,
    project.造价 || '', project.总面积 || '', project.综合进度 ?? '', project.计划开工, project.有效竣工,
    project.延期至, project.项目经理, project.预警数
  ]))
  const csv = '\ufeff' + rows.map(row => row.map(cell => `"${String(cell == null ? '' : cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `在建项目台账_${projectLedgerMeta.生成时间}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const syncFullscreen = () => { isFullscreen.value = Boolean(document.fullscreenElement) }
const toggleFullscreen = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await root.value.requestFullscreen()
  } catch {
    isFullscreen.value = false
  }
}
const backToLeader = async () => {
  if (document.fullscreenElement) {
    try { await document.exitFullscreen() } catch { /* 忽略退出全屏异常，仍执行跳转 */ }
  }
  router.push('/leadership')
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  syncFullscreen()
  const incomingKeyword = String(route.query.keyword || '')
  const incomingProject = String(route.query.project || '')
  if (incomingKeyword) keyword.value = incomingKeyword
  if (incomingProject) {
    const matched = projects.find(item => item.项目名称 === incomingProject)
    if (matched) openProject(matched)
  }
})
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen))
</script>

<style scoped>
.project-ledger { --line: rgba(136,186,237,.16); color: #edf5ff; }
.project-ledger:fullscreen, .project-ledger.is-fullscreen { overflow: auto; padding: 24px; background: #071a31; }
.ledger-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 20px; }
.module-label { color: #69b8ff; font-size: 12px; letter-spacing: 1px; }
h1 { margin: 13px 0 9px; color: #eff7ff; font-size: 26px; font-weight: 600; }
.ledger-heading p { margin: 0; color: #8da8c6; font-size: 13px; }
.heading-actions { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.snapshot-badge, .header-button { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border: 1px solid rgba(99,170,235,.18); border-radius: 9px; color: #9fc5e7; background: rgba(43,134,214,.09); font-size: 11px; }
.header-button { cursor: pointer; }
.header-button:hover { border-color: #3c9df4; color: #dff0ff; }
.glass-card { border: 1px solid var(--line); border-radius: 15px; background: linear-gradient(140deg, rgba(17,43,75,.8), rgba(10,29,54,.83)); box-shadow: 0 13px 34px rgba(0,9,23,.22), inset 0 1px rgba(255,255,255,.045); backdrop-filter: blur(18px); }
.ledger-note { display: flex; align-items: flex-start; gap: 9px; margin-bottom: 14px; padding: 12px 15px; border: 1px solid rgba(80,160,230,.16); border-left: 3px solid #3c9df4; border-radius: 10px; color: #91abc8; background: rgba(25,75,123,.18); font-size: 11px; line-height: 1.8; }
.ledger-note .el-icon { flex: none; margin-top: 3px; color: #62b7ff; font-size: 14px; }
.ledger-note b { color: #dceeff; }
.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; margin-bottom: 14px; padding: 13px; }
.search-box { display: flex; align-items: center; gap: 7px; flex: 1 1 280px; min-width: 220px; max-width: 380px; padding: 0 10px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; color: #6f96bd; background: rgba(4,20,39,.45); }
.search-box:focus-within { border-color: #3c9df4; box-shadow: 0 0 0 3px rgba(60,157,244,.1); }
.search-box input { width: 100%; min-width: 0; padding: 9px 0; border: 0; outline: 0; color: #e6f2ff; background: transparent; font-size: 11px; }
.search-box input::placeholder { color: #6685a6; }
.search-box button { border: 0; color: #8fb0d0; background: none; cursor: pointer; font-size: 17px; }
.filter-bar select { min-width: 128px; padding: 9px 28px 9px 10px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; outline: 0; color: #bdd5ee; background: #0b2442; font-size: 11px; cursor: pointer; }
.filter-bar select option { color: #e6f2ff; background: #0b2442; }
.filter-button, .export-button { display: inline-flex; align-items: center; gap: 6px; padding: 9px 11px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; color: #bdd5ee; background: rgba(43,134,214,.09); font-size: 11px; cursor: pointer; }
.filter-button:hover, .export-button:hover { border-color: #3c9df4; color: #dff0ff; }
.filter-button.active { border-color: rgba(241,194,94,.42); color: #f1c25e; background: rgba(241,194,94,.1); }
.view-switch { display: inline-flex; overflow: hidden; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; }
.view-switch button { display: inline-flex; align-items: center; gap: 5px; padding: 8px 10px; border: 0; border-right: 1px solid rgba(99,170,235,.16); color: #8faccb; background: rgba(4,20,39,.35); font-size: 11px; cursor: pointer; }
.view-switch button:last-child { border-right: 0; }
.view-switch button.active { color: #dff0ff; background: rgba(43,134,214,.24); }
.result-count { margin-left: auto; color: #7898ba; font-size: 10px; white-space: nowrap; }
.export-button { border-color: rgba(85,214,189,.25); color: #8ce0cf; background: rgba(52,183,134,.08); }
.table-card { overflow: hidden; }
.table-scroll { max-height: calc(100vh - 285px); min-height: 420px; overflow: auto; }
table { width: 100%; min-width: 1180px; border-collapse: collapse; font-size: 11px; }
thead { position: sticky; top: 0; z-index: 2; }
th { padding: 12px 13px; border-bottom: 1px solid rgba(99,170,235,.2); color: #9ebbd8; background: #0d2948; font-size: 10px; font-weight: 500; text-align: left; white-space: nowrap; }
td { padding: 12px 13px; border-bottom: 1px solid rgba(136,186,237,.09); color: #b9cde3; vertical-align: middle; }
tbody tr:last-child td { border-bottom: 0; }
.clickable-row { cursor: pointer; transition: background .15s; }
.clickable-row:hover { background: rgba(43,134,214,.1); }
.project-column { width: 28%; min-width: 280px; }
.project-name { color: #e4f1ff; font-weight: 500; line-height: 1.55; }
.project-meta { margin-top: 3px; color: #6f8dad; font-size: 9px; font-weight: 400; }
.number-column { text-align: right; }
.number-cell { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.status-tag { display: inline-flex; align-items: center; padding: 3px 7px; border: 1px solid transparent; border-radius: 20px; font-size: 9px; white-space: nowrap; }
.status-active { border-color: rgba(85,214,189,.25); color: #7de0cd; background: rgba(52,183,134,.1); }
.status-new { border-color: rgba(74,166,245,.28); color: #7fc4ff; background: rgba(38,144,243,.12); }
.status-sample { border-color: rgba(141,139,255,.28); color: #b5b1ff; background: rgba(135,123,255,.12); }
.status-pending { border-color: rgba(147,171,196,.25); color: #a8b9cc; background: rgba(120,140,165,.1); }
.status-closing { border-color: rgba(240,196,127,.28); color: #f0c47f; background: rgba(224,164,70,.1); }
.status-checking { border-color: rgba(241,194,94,.28); color: #f1c25e; background: rgba(241,194,94,.1); }
.status-stopped { border-color: rgba(236,103,103,.32); color: #f08a8a; background: rgba(236,103,103,.12); }
.status-done { border-color: rgba(85,214,189,.24); color: #83d9c3; background: rgba(52,183,134,.09); }
.status-other { border-color: rgba(136,186,237,.2); color: #9db5cf; background: rgba(136,186,237,.08); }
.progress-cell { min-width: 88px; }
.progress-cell > span { display: block; margin-bottom: 5px; color: #a9c2dd; font-size: 10px; font-variant-numeric: tabular-nums; }
.progress-track { height: 5px; overflow: hidden; border-radius: 8px; background: rgba(255,255,255,.06); }
.progress-track i { display: block; height: 100%; border-radius: inherit; background: #3c9df4; }
.progress-track i.progress-high { background: #55c99b; }
.progress-track i.progress-low { background: #ec6767; }
.overdue { color: #f08484 !important; }
.delay-text, .overdue-text { display: block; margin-top: 3px; font-size: 9px; }
.delay-text { color: #f0c47f; }
.overdue-text { color: #ec6767; }
.missing { color: #ec6767 !important; }
.muted { color: #607e9e; }
.warning-tags { display: flex; flex-wrap: wrap; gap: 5px; max-width: 230px; }
.warning-tags > * { display: inline-flex; align-items: center; padding: 3px 6px; border: 1px solid transparent; border-radius: 5px; font-size: 9px; line-height: 1.2; }
.warning-tags button { cursor: pointer; }
.warning-tags .high { border-color: rgba(236,103,103,.28); color: #f28c8c; background: rgba(236,103,103,.1); }
.warning-tags .medium { border-color: rgba(241,194,94,.26); color: #f1c25e; background: rgba(241,194,94,.09); }
mark.hl { padding: 0 1px; border-radius: 2px; color: #ffe1a3; background: rgba(241,194,94,.24); }
.empty-state { display: grid; place-items: center; gap: 10px; padding: 54px 20px; color: #7898ba; text-align: center; }
.empty-state .el-icon { font-size: 28px; color: #4d83b8; }
.empty-state p { margin: 0; font-size: 12px; }
.empty-state button { padding: 7px 12px; border: 1px solid rgba(99,170,235,.24); border-radius: 8px; color: #a9c9e9; background: rgba(43,134,214,.1); cursor: pointer; }
.project-card-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(290px,1fr)); gap: 13px; }
.project-card { position: relative; padding: 16px; overflow: hidden; cursor: pointer; transition: transform .18s, border-color .18s; }
.project-card::before { position: absolute; top: 0; right: 0; left: 0; height: 3px; background: linear-gradient(90deg,#3c9df4,#55d6bd); content: ''; }
.project-card.risk-high::before { background: linear-gradient(90deg,#ec6767,#f0a35e); }
.project-card.risk-medium::before { background: linear-gradient(90deg,#f1c25e,#3c9df4); }
.project-card:hover { transform: translateY(-2px); border-color: rgba(60,157,244,.42); }
.project-card-title { color: #e9f4ff; font-size: 13px; font-weight: 600; line-height: 1.55; }
.project-card-meta { margin-top: 6px; color: #7596b9; font-size: 10px; }
.project-card-tags { display: flex; align-items: center; gap: 9px; margin-top: 10px; color: #9eb8d4; font-size: 10px; }
.project-card-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; margin-top: 14px; padding: 12px 0; border-top: 1px solid rgba(136,186,237,.1); border-bottom: 1px solid rgba(136,186,237,.1); }
.project-card-stats div { display: grid; gap: 3px; }
.project-card-stats strong { color: #e6f2ff; font-size: 15px; font-weight: 600; }
.project-card-stats span { color: #6f8dad; font-size: 9px; }
.project-card .warning-tags { max-width: none; margin-top: 11px; }
.card-empty { grid-column: 1 / -1; border: 1px solid var(--line); border-radius: 15px; background: rgba(10,29,54,.6); }
.drawer-mask { position: fixed; inset: 0; z-index: 2000; display: flex; justify-content: flex-end; background: rgba(2,10,20,.68); backdrop-filter: blur(4px); animation: fade-in .2s ease; }
.project-drawer { display: flex; flex-direction: column; width: 680px; max-width: 96vw; height: 100%; border-left: 1px solid rgba(99,170,235,.24); background: #091f38; box-shadow: -18px 0 50px rgba(0,0,0,.35); animation: slide-in .28s ease; }
.drawer-header { display: flex; align-items: flex-start; gap: 16px; padding: 22px 24px 18px; border-bottom: 1px solid rgba(99,170,235,.16); background: linear-gradient(135deg,rgba(22,65,108,.7),rgba(8,28,51,.4)); }
.drawer-kicker { color: #62b7ff; font-size: 9px; letter-spacing: 1.2px; }
.drawer-header h2 { margin: 9px 0 8px; color: #edf6ff; font-size: 19px; font-weight: 600; line-height: 1.45; }
.drawer-header p { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin: 0; color: #85a5c7; font-size: 10px; }
.drawer-close { display: grid; place-items: center; flex: none; width: 32px; height: 32px; margin-left: auto; border: 1px solid rgba(99,170,235,.2); border-radius: 8px; color: #9ebbd8; background: rgba(4,20,39,.35); font-size: 17px; cursor: pointer; }
.drawer-close:hover { border-color: #ec6767; color: #f08a8a; }
.drawer-tabs { display: flex; gap: 2px; padding: 0 24px; border-bottom: 1px solid rgba(99,170,235,.16); background: #0a2340; }
.drawer-tabs button { padding: 12px 15px; border: 0; border-bottom: 2px solid transparent; color: #7f9fbe; background: none; font-size: 11px; cursor: pointer; }
.drawer-tabs button.active { border-bottom-color: #4aa8ff; color: #dff0ff; }
.drawer-body { flex: 1; overflow-y: auto; padding: 20px 24px 40px; }
.drawer-section { margin-bottom: 24px; }
.drawer-section h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; color: #a9c6e3; font-size: 11px; font-weight: 500; letter-spacing: .5px; }
.drawer-section h3::after { flex: 1; height: 1px; background: rgba(136,186,237,.12); content: ''; }
.drawer-section h3 span { color: #5f83a8; font-size: 9px; }
.alert-list { display: grid; gap: 8px; }
.alert-item { padding: 10px 12px; border-left: 3px solid; border-radius: 7px; }
.alert-item.high { border-color: #ec6767; background: rgba(236,103,103,.09); }
.alert-item.medium { border-color: #f1c25e; background: rgba(241,194,94,.08); }
.alert-item strong { display: block; margin-bottom: 3px; font-size: 11px; }
.alert-item.high strong { color: #f08a8a; }
.alert-item.medium strong { color: #f1c25e; }
.alert-item p { margin: 0; color: #96b2cf; font-size: 10px; line-height: 1.6; }
.no-alert { padding: 12px; border: 1px solid rgba(85,201,155,.18); border-radius: 8px; color: #83d9c3; background: rgba(85,201,155,.07); font-size: 10px; }
.drawer-progress { margin-bottom: 12px; }
.drawer-progress > div:first-child { display: flex; justify-content: space-between; margin-bottom: 6px; color: #89a8c7; font-size: 10px; }
.drawer-progress strong { color: #cfe5fa; font-weight: 500; }
.info-grid { display: grid; grid-template-columns: 110px 1fr; gap: 10px 14px; margin: 0; font-size: 11px; }
.info-grid.two-columns { grid-template-columns: 110px 1fr 110px 1fr; }
.info-grid dt { color: #6f90b2; }
.info-grid dd { margin: 0; color: #c3d9ee; line-height: 1.55; word-break: break-word; }
.raw-text { padding: 11px 13px; border: 1px solid rgba(136,186,237,.12); border-radius: 8px; color: #91aecb; background: rgba(3,16,32,.38); font-size: 10px; line-height: 1.85; white-space: pre-wrap; }
.raw-text strong { color: #f0c47f; }
.sample-stages { display: grid; grid-template-columns: repeat(3,1fr); gap: 9px; margin-bottom: 12px; }
.sample-stages div { display: grid; gap: 4px; padding: 13px 10px; border: 1px solid rgba(136,186,237,.16); border-radius: 8px; text-align: center; }
.sample-stages strong { color: #bdd5ee; font-size: 11px; }
.sample-stages span { color: #7898ba; font-size: 9px; }
.sample-stages .complete { border-color: rgba(85,201,155,.28); background: rgba(85,201,155,.08); }
.sample-stages .complete span { color: #83d9c3; }
.sample-stages .incomplete { border-color: rgba(236,103,103,.28); background: rgba(236,103,103,.08); }
.sample-stages .incomplete span { color: #f08a8a; }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes slide-in { from { transform: translateX(30px); opacity: .4; } to { transform: translateX(0); opacity: 1; } }
@media (max-width: 1100px) { .ledger-heading { align-items: flex-start; flex-direction: column; }.heading-actions { flex-wrap: wrap; }.result-count { margin-left: 0; }.table-scroll { max-height: none; } }
@media (max-width: 700px) { .filter-bar { align-items: stretch; }.search-box { max-width: none; }.filter-bar select { flex: 1 1 140px; }.project-card-grid { grid-template-columns: 1fr; }.info-grid.two-columns { grid-template-columns: 100px 1fr; }.drawer-header, .drawer-body { padding-right: 16px; padding-left: 16px; }.drawer-tabs { padding: 0 12px; }.drawer-tabs button { padding: 11px 10px; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; } }
</style>
