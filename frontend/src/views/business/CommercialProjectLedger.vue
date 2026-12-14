<template>
  <section ref="root" class="commercial-ledger" :class="{ 'is-fullscreen': isFullscreen }">
    <header class="ledger-heading">
      <div>
        <div class="module-label">中建装饰公司 · 商务采购</div>
        <h1>项目台账</h1>
        <p>集中管理项目合同、过程结算、收款与回款情况，点击项目查看总体信息并维护月度填报。</p>
      </div>
      <div class="heading-actions">
        <button type="button" class="header-button" @click="backToCockpit"><el-icon><Back /></el-icon>返回驾驶舱</button>
        <button type="button" class="header-button primary" @click="exportCsv"><el-icon><Download /></el-icon>导出 CSV</button>
        <button type="button" class="header-button" @click="toggleFullscreen"><el-icon><FullScreen v-if="!isFullscreen" /><Aim v-else /></el-icon>{{ isFullscreen ? '退出全屏' : '全屏' }}</button>
      </div>
    </header>

    <section class="summary-grid" aria-label="项目资金汇总">
      <article v-for="item in summaryItems" :key="item.label" class="glass-card summary-card" :class="item.tone">
        <div class="summary-label">{{ item.label }}</div>
        <div class="summary-value"><strong>{{ item.value }}</strong><span>{{ item.unit }}</span></div>
        <div class="summary-note">{{ item.note }}</div>
      </article>
    </section>

    <section class="filter-bar glass-card" aria-label="项目台账筛选">
      <div class="search-box">
        <el-icon><Search /></el-icon>
        <input v-model="keyword" type="text" autocomplete="off" spellcheck="false" placeholder="搜索项目名称 / 编号 / 负责人 / 单位" />
        <button v-if="keyword" type="button" title="清空搜索" @click="keyword = ''">×</button>
      </div>
      <select v-model="district" aria-label="按区县筛选">
        <option value="">全部区县</option>
        <option v-for="item in districts" :key="item" :value="item">{{ item }}</option>
      </select>
      <select v-model="projectType" aria-label="按工程类型筛选">
        <option value="">全部类型</option>
        <option v-for="item in projectTypes" :key="item" :value="item">{{ item }}</option>
      </select>
      <select v-model="stage" aria-label="按项目阶段筛选">
        <option value="">全部阶段</option>
        <option v-for="item in STAGES" :key="item" :value="item">{{ item }}</option>
      </select>
      <select v-model="statusFilter" aria-label="按填报与回款状态筛选">
        <option value="">全部状态</option>
        <option value="unreported">本月未填报</option>
        <option value="risk">回款率偏低</option>
        <option value="unsigned">未签约/在签</option>
      </select>
      <select v-model="sortBy" aria-label="项目排序">
        <option value="id">默认排序</option>
        <option value="outstanding">未收回资金↓</option>
        <option value="contract">合同额↓</option>
        <option value="rate">回款率↑</option>
      </select>
      <span class="result-count">共 {{ filteredProjects.length }} 条</span>
      <button type="button" class="reset-button" @click="resetFilters"><el-icon><RefreshLeft /></el-icon>重置</button>
    </section>

    <section class="table-card glass-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>项目编号</th>
              <th class="project-column">项目名称</th>
              <th>区县</th>
              <th>负责人</th>
              <th class="number-column">合同额(万元)</th>
              <th>签约进度</th>
              <th class="number-column">累计过程结算</th>
              <th class="number-column">累计收款</th>
              <th class="number-column">未收回资金</th>
              <th>回款率</th>
              <th>阶段</th>
              <th>本月填报</th>
              <th class="action-column">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="project in pagedProjects" :key="project.id" class="clickable-row" @click="openProject(project)">
              <td class="project-id">{{ project.id }}</td>
              <td class="project-name">
                <HighlightText :text="project.name" :query="keyword" />
                <div class="project-meta">{{ project.type }} · {{ project.unit }}</div>
              </td>
              <td>{{ project.district }}</td>
              <td><HighlightText :text="project.manager" :query="keyword" /></td>
              <td class="number-cell">{{ formatMoney(project.contract) }}</td>
              <td>
                <div class="progress-cell">
                  <span>{{ project.signProgress }}%</span>
                  <div class="progress-track"><i :class="project.signProgress === 100 ? 'complete' : 'pending'" :style="{ width: `${project.signProgress}%` }"></i></div>
                </div>
              </td>
              <td class="number-cell">{{ formatMoney(calcProject(project).settlement) }}</td>
              <td class="number-cell">{{ formatMoney(calcProject(project).collection) }}</td>
              <td class="number-cell" :class="{ 'amount-risk': calcProject(project).outstanding > averageOutstanding }">{{ formatMoney(calcProject(project).outstanding) }}</td>
              <td><span class="status-tag" :class="rateClass(calcProject(project).rate)">{{ formatRate(calcProject(project).rate) }}%</span></td>
              <td><span class="status-tag" :class="stageClass(project.stage)">{{ project.stage }}</span></td>
              <td><span class="status-tag" :class="isReported(project) ? 'status-good' : 'status-muted'">{{ isReported(project) ? '已填报' : '未填报' }}</span></td>
              <td class="action-column"><button type="button" class="row-button" @click.stop="openProject(project, true)">填报</button></td>
            </tr>
            <tr v-if="!pagedProjects.length">
              <td colspan="13">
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
      <footer class="table-footer">
        <span>第 {{ page }} / {{ pageCount }} 页 · 每页 10 条</span>
        <div class="pager-buttons">
          <button type="button" :disabled="page <= 1" @click="page -= 1">上一页</button>
          <button type="button" :disabled="page >= pageCount" @click="page += 1">下一页</button>
        </div>
      </footer>
    </section>

    <div v-if="selectedProject" class="drawer-mask" @click.self="closeProject">
      <aside class="project-drawer" role="dialog" aria-modal="true" aria-labelledby="commercial-project-title" @click.stop>
        <header class="drawer-header">
          <div>
            <span class="drawer-kicker">项目总体信息 · PROJECT OVERVIEW</span>
            <h2 id="commercial-project-title">{{ selectedProject.name }}</h2>
            <p>{{ selectedProject.id }} · {{ selectedProject.district }} · {{ selectedProject.type }}<span>·</span><span class="status-tag" :class="stageClass(selectedProject.stage)">{{ selectedProject.stage }}</span></p>
          </div>
          <button type="button" class="drawer-close" title="关闭" @click="closeProject"><el-icon><Close /></el-icon></button>
        </header>

        <div class="drawer-body">
          <section class="detail-summary-grid">
            <article v-for="item in detailSummary" :key="item.label" class="detail-summary" :class="item.tone">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}<small>{{ item.unit }}</small></strong>
              <p>{{ item.note }}</p>
            </article>
          </section>

          <section class="drawer-section">
            <h3>项目总体信息</h3>
            <dl class="info-grid">
              <div><dt>项目编号</dt><dd>{{ selectedProject.id }}</dd></div>
              <div><dt>项目地点</dt><dd>{{ selectedProject.address }}</dd></div>
              <div><dt>工程类型</dt><dd>{{ selectedProject.type }}</dd></div>
              <div><dt>建设单位</dt><dd>{{ selectedProject.unit }}</dd></div>
              <div><dt>项目负责人</dt><dd>{{ selectedProject.manager }}</dd></div>
              <div><dt>联系方式</dt><dd>{{ selectedProject.phone }}</dd></div>
              <div><dt>签约状态</dt><dd>{{ selectedProject.signStatus }}（{{ selectedProject.signProgress }}%）</dd></div>
              <div><dt>签约日期</dt><dd>{{ selectedProject.signDate }}</dd></div>
              <div><dt>计划竣工</dt><dd>{{ selectedProject.planEnd }}</dd></div>
              <div><dt>当前阶段</dt><dd>{{ selectedProject.stage }}</dd></div>
              <div><dt>形象进度</dt><dd>{{ selectedProject.progress }}%</dd></div>
              <div><dt>总结算状态</dt><dd>{{ selectedProject.final.status }}{{ selectedProject.final.date ? ` · ${selectedProject.final.date}` : '' }}</dd></div>
            </dl>
            <div class="contract-note"><strong>合同约定</strong><p>{{ selectedProject.remark }}</p></div>
          </section>

          <section class="drawer-section">
            <h3>进度与资金核对</h3>
            <div class="detail-progress-list">
              <div v-for="item in detailProgress" :key="item.label">
                <div><span>{{ item.label }}</span><strong>{{ formatRate(item.value) }}%</strong></div>
                <div class="progress-track"><i :class="item.tone" :style="{ width: `${Math.min(Math.max(item.value, 0), 100)}%` }"></i></div>
              </div>
            </div>
            <div class="funding-note">
              <strong>未收回资金 {{ formatMoney(selectedCalc.outstanding) }} 万元</strong>
              <span>= 结算口径金额 {{ formatMoney(selectedCalc.basis) }} − 累计项目收款 {{ formatMoney(selectedCalc.collection) }}</span>
              <p>{{ selectedProject.final.status === '已审定' ? '本项目总结算已审定，结算口径采用审定金额。' : '本项目总结算未审定，结算口径暂采用累计过程结算。' }} {{ selectedProject.final.note }}</p>
            </div>
          </section>

          <section class="drawer-section monthly-section" ref="monthlySection">
            <div class="section-title-row">
              <div><h3>月度填报明细与自动汇总</h3><p>直接维护过程结算与项目收款，累计数据和资金指标自动重算并保存。</p></div>
              <span class="status-tag status-good">自动保存</span>
            </div>
            <div class="table-scroll monthly-scroll">
              <table class="monthly-table">
                <thead>
                  <tr>
                    <th>月份</th>
                    <th class="number-column">过程结算(万元)</th>
                    <th class="number-column">项目收款(万元)</th>
                    <th class="number-column">累计结算</th>
                    <th class="number-column">累计收款</th>
                    <th class="number-column">未收回资金</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in monthlyRows" :key="row.month" :class="{ current: row.month === REPORT_MONTH }">
                    <td>{{ row.label }}{{ row.month === REPORT_MONTH ? '（本月）' : '' }}</td>
                    <td class="number-column"><input v-model.number="row.settlement" type="number" min="0" step="1" @change="updateMonth(row.month, 'settle', row.settlement)" /></td>
                    <td class="number-column"><input v-model.number="row.collection" type="number" min="0" step="1" @change="updateMonth(row.month, 'collect', row.collection)" /></td>
                    <td class="number-cell">{{ formatMoney(row.cumulativeSettlement) }}</td>
                    <td class="number-cell">{{ formatMoney(row.cumulativeCollection) }}</td>
                    <td class="number-cell amount-risk">{{ formatMoney(row.outstanding) }}</td>
                    <td><span class="status-tag" :class="row.reported ? 'status-good' : 'status-muted'">{{ row.reported ? '已填报' : '未填报' }}</span></td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td>合计</td>
                    <td class="number-cell">{{ formatMoney(selectedCalc.settlement - selectedProject.openingSettlement) }}</td>
                    <td class="number-cell">{{ formatMoney(selectedCalc.collection - selectedProject.openingCollection) }}</td>
                    <td class="number-cell">{{ formatMoney(selectedCalc.settlement) }}</td>
                    <td class="number-cell">{{ formatMoney(selectedCalc.collection) }}</td>
                    <td class="number-cell amount-risk">{{ formatMoney(selectedCalc.outstanding) }}</td>
                    <td>{{ selectedProject.final.status }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  MONTHS,
  REPORT_MONTH,
  STAGES,
  calcProject,
  formatMoney,
  formatRate,
  formatYi,
  getTotals,
  loadCommercialProjects,
  saveCommercialProjects
} from './commercial-project-ledger-data'

const router = useRouter()
const root = ref(null)
const monthlySection = ref(null)
const isFullscreen = ref(false)
const projects = ref(loadCommercialProjects())
const keyword = ref('')
const district = ref('')
const projectType = ref('')
const stage = ref('')
const statusFilter = ref('')
const sortBy = ref('id')
const page = ref(1)
const selectedProject = ref(null)
const focusMonthly = ref(false)

const districts = [...new Set(projects.value.map(item => item.district).filter(Boolean))]
const projectTypes = [...new Set(projects.value.map(item => item.type).filter(Boolean))]
const totals = computed(() => getTotals(projects.value))
const averageOutstanding = computed(() => totals.value.outstanding / Math.max(projects.value.length, 1))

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
      return text.split(regex).map((part, index) => tokens.includes(part.toLowerCase()) ? h('mark', { class: 'hl', key: index }, part) : h('span', { key: index }, part))
    }
  }
})

const isReported = project => project.settle?.[REPORT_MONTH] !== undefined || project.collect?.[REPORT_MONTH] !== undefined
const rateClass = rate => rate < 70 ? 'status-danger' : rate < 85 ? 'status-warning' : 'status-good'
const stageClass = value => ({
  前期准备: 'status-muted', 基础施工: 'status-info', 主体结构: 'status-info', 装饰安装: 'status-processing', 竣工验收: 'status-warning', 结算阶段: 'status-good'
}[value] || 'status-muted')

const summaryItems = computed(() => [
  { label: '合同总额', value: formatYi(totals.value.contract), unit: '亿元', note: '含全部签约阶段', tone: 'blue' },
  { label: '累计过程结算', value: formatYi(totals.value.settlement), unit: '亿元', note: '期初累计 + 各月填报', tone: 'violet' },
  { label: '累计收款', value: formatYi(totals.value.collection), unit: '亿元', note: `整体回款率 ${formatRate(totals.value.rate)}%`, tone: 'green' },
  { label: '未收回资金', value: formatYi(totals.value.outstanding), unit: '亿元', note: '按结算口径测算，需持续跟进', tone: 'red' }
])

const filteredProjects = computed(() => {
  const query = keyword.value.toLowerCase().trim()
  const list = projects.value.filter(project => {
    if (district.value && project.district !== district.value) return false
    if (projectType.value && project.type !== projectType.value) return false
    if (stage.value && project.stage !== stage.value) return false
    if (statusFilter.value === 'unreported' && isReported(project)) return false
    if (statusFilter.value === 'risk' && calcProject(project).rate >= 70) return false
    if (statusFilter.value === 'unsigned' && project.signStatus === '已签约') return false
    if (query) {
      const haystack = [project.name, project.id, project.manager, project.unit, project.district, project.type].join(' ').toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
  return list.sort((a, b) => {
    if (sortBy.value === 'outstanding') return calcProject(b).outstanding - calcProject(a).outstanding
    if (sortBy.value === 'contract') return b.contract - a.contract
    if (sortBy.value === 'rate') return calcProject(a).rate - calcProject(b).rate
    return a.id.localeCompare(b.id, 'zh-Hans-CN')
  })
})

const pageCount = computed(() => Math.max(1, Math.ceil(filteredProjects.value.length / 10)))
const pagedProjects = computed(() => filteredProjects.value.slice((page.value - 1) * 10, page.value * 10))
watch([keyword, district, projectType, stage, statusFilter, sortBy], () => { page.value = 1 })
watch(pageCount, value => { if (page.value > value) page.value = value })

const selectedCalc = computed(() => selectedProject.value ? calcProject(selectedProject.value) : { settlement: 0, collection: 0, basis: 0, outstanding: 0, rate: 0 })
const detailSummary = computed(() => {
  const project = selectedProject.value
  const calculated = selectedCalc.value
  if (!project) return []
  return [
    { label: '合同签约额', value: formatMoney(project.contract), unit: '万元', note: `签约日期 ${project.signDate}`, tone: 'blue' },
    { label: '签约进度', value: project.signProgress, unit: '%', note: project.signStatus, tone: project.signProgress === 100 ? 'green' : 'gold' },
    { label: '累计过程结算', value: formatMoney(calculated.settlement), unit: '万元', note: `含期初 ${formatMoney(project.openingSettlement)} 万元`, tone: 'blue' },
    { label: '项目总结算', value: project.final.amount ? formatMoney(project.final.amount) : '—', unit: project.final.amount ? '万元' : '', note: project.final.status, tone: 'gold' },
    { label: '累计项目收款', value: formatMoney(calculated.collection), unit: '万元', note: `回款率 ${formatRate(calculated.rate)}%`, tone: 'green' },
    { label: '未收回资金', value: formatMoney(calculated.outstanding), unit: '万元', note: calculated.rate < 70 ? '回款偏慢，需重点跟进' : '按结算口径计算', tone: 'red' }
  ]
})
const detailProgress = computed(() => {
  const project = selectedProject.value
  if (!project) return []
  return [
    { label: '合同签约', value: project.signProgress, tone: 'complete' },
    { label: '施工形象', value: project.progress, tone: 'normal' },
    { label: '结算办理', value: selectedCalc.value.basis / Math.max(project.contract, 1) * 100, tone: 'pending' },
    { label: '资金回款', value: selectedCalc.value.rate, tone: selectedCalc.value.rate < 70 ? 'risk' : 'complete' }
  ]
})
const monthlyRows = computed(() => {
  const project = selectedProject.value
  if (!project) return []
  let cumulativeSettlement = Number(project.openingSettlement || 0)
  let cumulativeCollection = Number(project.openingCollection || 0)
  return MONTHS.map(month => {
    const settlement = Number(project.settle?.[month] || 0)
    const collection = Number(project.collect?.[month] || 0)
    cumulativeSettlement += settlement
    cumulativeCollection += collection
    const basis = project.final?.status === '已审定' && Number(project.final?.amount) > 0 ? Number(project.final.amount) : cumulativeSettlement
    return {
      month,
      label: `${month.slice(0, 4)}年${Number(month.slice(5))}月`,
      settlement,
      collection,
      cumulativeSettlement,
      cumulativeCollection,
      outstanding: Math.max(0, basis - cumulativeCollection),
      reported: project.settle?.[month] !== undefined || project.collect?.[month] !== undefined
    }
  })
})

const resetFilters = () => {
  keyword.value = ''
  district.value = ''
  projectType.value = ''
  stage.value = ''
  statusFilter.value = ''
  sortBy.value = 'id'
}
const openProject = (project, monthly = false) => {
  selectedProject.value = project
  focusMonthly.value = monthly
}
const closeProject = () => {
  selectedProject.value = null
  focusMonthly.value = false
}
const updateMonth = (month, field, value) => {
  const project = selectedProject.value
  if (!project) return
  const normalized = Math.max(0, Number(value) || 0)
  if (!project[field]) project[field] = {}
  project[field][month] = normalized
  saveCommercialProjects(projects.value)
  ElMessage.success('填报已保存，汇总数据已更新')
}

const exportCsv = () => {
  const rows = [[
    '项目编号', '项目名称', '区县', '工程类型', '建设单位', '负责人', '合同额(万元)', '签约进度', '签约状态',
    '累计过程结算(万元)', '累计收款(万元)', '未收回资金(万元)', '回款率', '阶段', '本月填报'
  ]]
  filteredProjects.value.forEach(project => {
    const calculated = calcProject(project)
    rows.push([
      project.id, project.name, project.district, project.type, project.unit, project.manager, project.contract,
      project.signProgress, project.signStatus, calculated.settlement, calculated.collection, calculated.outstanding,
      `${formatRate(calculated.rate)}%`, project.stage, isReported(project) ? '已填报' : '未填报'
    ])
  })
  const csv = '\ufeff' + rows.map(row => row.map(cell => `"${String(cell == null ? '' : cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `商务采购项目台账_${REPORT_MONTH}.csv`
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
const backToCockpit = async () => {
  if (document.fullscreenElement) {
    try { await document.exitFullscreen() } catch { /* 忽略退出全屏异常 */ }
  }
  router.push('/commercial/cockpit')
}
const onKeydown = event => {
  if (event.key === 'Escape' && selectedProject.value) closeProject()
}

watch(selectedProject, async project => {
  if (!project || !focusMonthly.value) return
  await new Promise(resolve => requestAnimationFrame(resolve))
  monthlySection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('keydown', onKeydown)
  syncFullscreen()
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.commercial-ledger { --line: rgba(136,186,237,.16); color: #edf5ff; }
.commercial-ledger:fullscreen, .commercial-ledger.is-fullscreen { overflow: auto; padding: 28px; background: #071a31; }
.ledger-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 21px; }
.module-label { color: #69b8ff; font-size: 12px; letter-spacing: 1px; }
h1 { margin: 14px 0 10px; color: #eff7ff; font-size: 26px; font-weight: 600; }
.ledger-heading p { margin: 0; color: #8da8c6; font-size: 13px; line-height: 1.7; }
.heading-actions { display: flex; align-items: center; gap: 9px; white-space: nowrap; }
.header-button { display: inline-flex; align-items: center; gap: 7px; padding: 9px 12px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; color: #a9c8e6; background: rgba(43,134,214,.09); font-size: 12px; cursor: pointer; transition: .18s; }
.header-button:hover { border-color: #3c9df4; color: #dff0ff; background: rgba(43,134,214,.18); }
.header-button.primary { border-color: rgba(85,212,162,.24); color: #a5e6d1; background: rgba(52,183,134,.1); }
.glass-card { border: 1px solid var(--line); border-radius: 15px; background: linear-gradient(140deg, rgba(17,43,75,.8), rgba(10,29,54,.83)); box-shadow: 0 13px 34px rgba(0,9,23,.22); backdrop-filter: blur(18px); }
.summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 16px; }
.summary-card { position: relative; overflow: hidden; padding: 17px 18px 15px; }
.summary-card::after { position: absolute; top: 0; right: 0; width: 58px; height: 58px; border-radius: 0 0 0 58px; content: ''; opacity: .24; }
.summary-card.blue::after { background: #37a8ff; }.summary-card.violet::after { background: #8d8bff; }.summary-card.green::after { background: #52d2c2; }.summary-card.red::after { background: #df789b; }
.summary-label { color: #9eb7d0; font-size: 12px; }
.summary-value { display: flex; align-items: baseline; gap: 6px; margin-top: 10px; }
.summary-value strong { color: #f2f7ff; font-size: clamp(24px,2vw,31px); font-weight: 600; letter-spacing: -.6px; }
.summary-value span { color: #8fa9c4; font-size: 11px; }
.summary-note { margin-top: 7px; color: #708eac; font-size: 10px; }
.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding: 13px 14px; }
.search-box { display: flex; align-items: center; gap: 8px; width: 280px; min-width: 220px; padding: 0 11px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; color: #6f9ec5; background: rgba(4,20,39,.45); }
.search-box:focus-within { border-color: rgba(61,157,244,.65); box-shadow: 0 0 0 3px rgba(61,157,244,.09); }
.search-box input { width: 100%; height: 34px; border: 0; outline: 0; color: #dcecff; background: transparent; font-size: 12px; }
.search-box input::placeholder { color: #6684a3; }
.search-box button { border: 0; color: #7f9fbe; background: none; font-size: 18px; cursor: pointer; }
.filter-bar select { height: 36px; padding: 0 29px 0 10px; border: 1px solid rgba(99,170,235,.2); border-radius: 9px; outline: 0; color: #a9c8e6; background: #0a2442; font-size: 11px; cursor: pointer; }
.result-count { margin-left: auto; color: #7797b6; font-size: 11px; white-space: nowrap; }
.reset-button { display: inline-flex; align-items: center; gap: 5px; height: 36px; padding: 0 11px; border: 1px solid rgba(99,170,235,.18); border-radius: 9px; color: #8eafce; background: rgba(43,134,214,.07); font-size: 11px; cursor: pointer; }
.table-card { overflow: hidden; }
.table-scroll { overflow-x: auto; }
table { width: 100%; min-width: 1320px; border-collapse: collapse; font-size: 11px; }
th { padding: 13px 12px; border-bottom: 1px solid rgba(136,186,237,.14); color: #8eabc8; background: rgba(5,22,42,.52); font-weight: 500; text-align: left; white-space: nowrap; }
td { padding: 13px 12px; border-bottom: 1px solid rgba(136,186,237,.08); color: #b9cde1; vertical-align: middle; }
tbody tr { transition: background .16s; }
tbody tr:hover { background: rgba(46,126,202,.08); }
.clickable-row { cursor: pointer; }
.project-column { min-width: 245px; }
.project-id { color: #6f9dca; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: nowrap; }
.project-name { max-width: 310px; color: #dceaff; font-weight: 500; }
.project-meta { overflow: hidden; margin-top: 5px; color: #6685a5; font-size: 9px; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
.number-column { text-align: right; }
.number-cell { color: #d3e4f6; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
.amount-risk { color: #f09a9a !important; }
.progress-cell { display: flex; align-items: center; gap: 7px; min-width: 104px; }
.progress-cell > span { width: 34px; color: #9fb9d3; font-size: 10px; text-align: right; }
.progress-track { flex: 1; height: 6px; overflow: hidden; border-radius: 8px; background: rgba(255,255,255,.06); }
.progress-track i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg,#2678ce,#48b1f7); }
.progress-track i.complete { background: linear-gradient(90deg,#218b72,#55d4a2); }.progress-track i.pending { background: linear-gradient(90deg,#9a7532,#f3b95f); }.progress-track i.normal { background: linear-gradient(90deg,#2678ce,#48b1f7); }.progress-track i.risk { background: linear-gradient(90deg,#a94862,#df789b); }
.status-tag { display: inline-flex; align-items: center; padding: 4px 8px; border: 1px solid transparent; border-radius: 20px; font-size: 10px; line-height: 1; white-space: nowrap; }
.status-good { border-color: rgba(82,210,194,.2); color: #7ee0cd; background: rgba(52,183,134,.1); }
.status-danger { border-color: rgba(223,120,155,.22); color: #f2a0b6; background: rgba(190,72,105,.12); }
.status-warning, .status-processing { border-color: rgba(243,185,95,.22); color: #f3c477; background: rgba(190,139,52,.11); }
.status-info { border-color: rgba(55,168,255,.2); color: #83c7ff; background: rgba(38,144,243,.11); }
.status-muted { border-color: rgba(133,163,190,.18); color: #8fa9c2; background: rgba(133,163,190,.08); }
.action-column { width: 70px; text-align: center; }
.row-button { padding: 5px 9px; border: 1px solid rgba(55,168,255,.24); border-radius: 7px; color: #83c7ff; background: rgba(38,144,243,.09); font-size: 10px; cursor: pointer; }
.row-button:hover { border-color: rgba(55,168,255,.55); background: rgba(38,144,243,.18); }
.table-footer { display: flex; align-items: center; justify-content: space-between; padding: 13px 15px; color: #7896b4; font-size: 11px; }
.pager-buttons { display: flex; gap: 8px; }
.pager-buttons button { padding: 6px 11px; border: 1px solid rgba(99,170,235,.18); border-radius: 7px; color: #9ab9d7; background: rgba(43,134,214,.07); font-size: 11px; cursor: pointer; }
.pager-buttons button:disabled { opacity: .35; cursor: not-allowed; }
.empty-state { padding: 52px 20px; color: #7896b4; text-align: center; }
.empty-state .el-icon { color: #4f8fc9; font-size: 30px; }
.empty-state p { margin: 12px 0; }
.empty-state button { border: 0; color: #6fc1ff; background: none; cursor: pointer; }
.hl { padding: 0 2px; border-radius: 3px; color: #fff; background: rgba(55,168,255,.32); }
.drawer-mask { position: fixed; z-index: 3000; inset: 0; display: flex; justify-content: flex-end; background: rgba(1,9,19,.66); backdrop-filter: blur(4px); }
.project-drawer { width: min(1040px, 94vw); height: 100%; overflow-y: auto; border-left: 1px solid rgba(99,170,235,.24); background: #081c33; box-shadow: -22px 0 60px rgba(0,0,0,.34); }
.drawer-header { position: sticky; z-index: 2; top: 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; padding: 23px 26px 19px; border-bottom: 1px solid rgba(136,186,237,.14); background: rgba(8,28,51,.96); backdrop-filter: blur(16px); }
.drawer-kicker { color: #5fa9e8; font-size: 10px; letter-spacing: 1.1px; }
.drawer-header h2 { margin: 9px 0 8px; color: #edf6ff; font-size: 22px; font-weight: 600; }
.drawer-header p { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin: 0; color: #809fbd; font-size: 11px; }
.drawer-close { display: grid; place-items: center; flex: 0 0 32px; width: 32px; height: 32px; border: 1px solid rgba(99,170,235,.18); border-radius: 8px; color: #91b0cd; background: rgba(43,134,214,.08); font-size: 18px; cursor: pointer; }
.drawer-body { display: grid; gap: 15px; padding: 20px 26px 34px; }
.detail-summary-grid { display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); gap: 10px; }
.detail-summary { min-width: 0; padding: 13px 12px; border: 1px solid rgba(136,186,237,.13); border-radius: 11px; background: rgba(17,43,75,.58); }
.detail-summary > span { color: #8eabc8; font-size: 10px; }
.detail-summary strong { display: block; overflow: hidden; margin-top: 8px; color: #eef6ff; font-size: 18px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.detail-summary small { margin-left: 3px; color: #7896b4; font-size: 9px; font-weight: 400; }
.detail-summary p { overflow: hidden; margin: 7px 0 0; color: #6886a5; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.detail-summary.red strong { color: #f2a0b6; }.detail-summary.green strong { color: #7ee0cd; }.detail-summary.gold strong { color: #f3c477; }
.drawer-section { padding: 18px; border: 1px solid rgba(136,186,237,.13); border-radius: 13px; background: rgba(13,36,64,.58); }
.drawer-section h3 { margin: 0 0 14px; color: #dcecff; font-size: 14px; font-weight: 600; }
.info-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 1px; overflow: hidden; border: 1px solid rgba(136,186,237,.1); border-radius: 10px; background: rgba(136,186,237,.1); }
.info-grid > div { min-width: 0; padding: 11px 12px; background: #0b2340; }
.info-grid dt { color: #708eac; font-size: 10px; }
.info-grid dd { overflow: hidden; margin: 6px 0 0; color: #c6daee; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.contract-note { margin-top: 14px; padding: 12px 13px; border-left: 2px solid #3c9df4; color: #7f9dbb; background: rgba(43,134,214,.07); font-size: 11px; }
.contract-note strong { color: #9fc6e9; }.contract-note p { margin: 6px 0 0; line-height: 1.8; }
.detail-progress-list { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px 22px; }
.detail-progress-list > div > div:first-child { display: flex; justify-content: space-between; margin-bottom: 7px; color: #8eabc8; font-size: 11px; }
.detail-progress-list strong { color: #cfe4f9; font-weight: 500; }
.detail-progress-list .progress-track { height: 7px; }
.funding-note { display: grid; gap: 5px; margin-top: 17px; padding: 12px 13px; border: 1px solid rgba(223,120,155,.16); border-radius: 9px; color: #b98fa0; background: rgba(190,72,105,.06); font-size: 11px; }
.funding-note strong { color: #f2a0b6; }.funding-note p { margin: 3px 0 0; color: #809fbd; line-height: 1.7; }
.section-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 13px; }
.section-title-row h3 { margin-bottom: 6px; }.section-title-row p { margin: 0; color: #708eac; font-size: 10px; }
.monthly-scroll { border: 1px solid rgba(136,186,237,.11); border-radius: 10px; }
.monthly-table { min-width: 860px; }
.monthly-table th, .monthly-table td { padding: 10px 11px; }
.monthly-table tr.current { background: rgba(43,134,214,.08); }
.monthly-table input { width: 112px; height: 30px; padding: 0 8px; border: 1px solid rgba(99,170,235,.18); border-radius: 6px; outline: 0; color: #dcecff; background: rgba(4,20,39,.5); font-size: 11px; text-align: right; }
.monthly-table input:focus { border-color: rgba(61,157,244,.65); box-shadow: 0 0 0 2px rgba(61,157,244,.09); }
.monthly-table tfoot td { border-top: 1px solid rgba(136,186,237,.16); border-bottom: 0; color: #dcecff; background: rgba(5,22,42,.55); font-weight: 600; }
@media (max-width: 1200px) { .summary-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }.detail-summary-grid { grid-template-columns: repeat(3,minmax(0,1fr)); } }
@media (max-width: 860px) { .ledger-heading { align-items: flex-start; flex-direction: column; }.heading-actions { flex-wrap: wrap; }.search-box { width: 100%; }.result-count { margin-left: 0; }.info-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }.detail-progress-list { grid-template-columns: 1fr; } }
@media (max-width: 560px) { .summary-grid, .detail-summary-grid { grid-template-columns: 1fr; }.project-drawer { width: 100vw; }.drawer-header, .drawer-body { padding-left: 16px; padding-right: 16px; }.info-grid { grid-template-columns: 1fr; } }
</style>
