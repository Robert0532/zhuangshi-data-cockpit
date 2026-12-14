import { projects } from './project-ledger-data'

const sum = list => list.reduce((total, item) => total + (Number(item.造价) || 0), 0) / 10000
const inProgressStatuses = ['在施', '收尾', '新开', '样板', '停工', '停缓建']
const projectRow = (item, unit = '亿元') => ({
  name: item.项目名称,
  meta: `${item.经理部} · ${item.省份}${item.城市 || ''} · ${item.状态} · ${item.综合进度 == null ? '进度未填报' : `进度 ${item.综合进度}%`}`,
  value: unit === '亿元' ? `${sum([item]).toFixed(2)} 亿元` : `${item.综合进度 == null ? '—' : `${item.综合进度}%`}`,
  project: item
})
const detailEntry = (title, list, description, formula, unit = '个', note = '') => ({
  title, description, formula, unit,
  value: unit === '亿元' ? sum(list) : list.length,
  displayValue: unit === '亿元' ? sum(list).toFixed(2) : list.length,
  note: note || `当前明细共 ${list.length} 条`, rows: list.map(item => projectRow(item, unit))
})
const groupEntry = (title, description, formula, groups, unit = '个') => {
  const list = groups.flatMap(item => item.projects)
  return { title, description, formula, unit, value: list.length, displayValue: list.length, breakdownTotal: list.length, note: `共 ${groups.length} 个构成维度`, breakdown: groups.map(item => ({ label: item.label, value: unit === '亿元' ? sum(item.projects) : item.projects.length, unit, projects: item.projects, description: `${title}中“${item.label}”口径的项目明细。`, formula })), rows: list.map(item => projectRow(item, unit)) }
}
const allProjects = projects
const inProgress = allProjects.filter(item => inProgressStatuses.includes(item.状态))
const riskProjects = allProjects.filter(item => item.预警数 > 0)
const mediumRisk = allProjects.filter(item => item.最高级别 === '中')
const new2026 = allProjects.filter(item => String(item.计划开工 || '').startsWith('2026'))
const unstarted = allProjects.filter(item => item.综合进度 === 0 || ['未进场', '中标', '暂未开标'].includes(item.状态))
const completed = allProjects.filter(item => item.状态 === '竣工')
const warningRecords = [
  { name: '星桥城市中心区酒店项目', meta: '合同付款预警 · 应付节点已逾期 12 天', value: '红色预警', project: inProgress[0] },
  { name: '师大东路站 TOD 项目', meta: '合同付款预警 · 付款审批待完成', value: '黄色预警', project: inProgress[1] },
  { name: '西岸艺术中心', meta: '合同付款预警 · 本期付款正常', value: '绿色正常', project: inProgress[2] },
  { name: '石材供应合同', meta: '材料采购预警 · 到货延期 8 天', value: '红色预警', project: inProgress[3] },
  { name: '铝板采购订单', meta: '材料采购预警 · 库存低于安全值', value: '黄色预警', project: inProgress[4] },
  { name: '产业园区施工图设计', meta: '设计进度预警 · 关键节点滞后 7 天', value: '红色预警', project: inProgress[5] },
  { name: '城市更新项目深化设计', meta: '设计进度预警 · 待业主确认方案', value: '黄色预警', project: inProgress[6] },
  { name: '国际博览中心项目', meta: '施工进度预警 · 总体进度滞后 5%', value: '红色预警', project: inProgress[7] },
  { name: '人才公寓工程', meta: '施工进度预警 · 关键工序存在偏差', value: '黄色预警', project: inProgress[8] }
]
const warningEntry = (type = '全部预警') => {
  const records = type === '全部预警' ? warningRecords : warningRecords.filter(item => item.meta.startsWith(type))
  return { title: type, value: records.length, displayValue: records.length, unit: '条', description: '汇总合同付款、材料采购、设计进度和施工进度四类重点预警事项。', formula: '预警事项数 = 各业务模块命中预警规则的记录数之和', note: '点击明细可继续查看关联项目档案', rows: records }
}
export const warningProjects = riskProjects

export function createMetricDrill(key) {
  if (key === 'in-progress-projects') return groupEntry('在建项目', '统计当前处于在施、收尾、新开、样板、停工和停缓建状态的项目。', '在建项目数 = 各在建状态项目数量之和', ['在施', '收尾', '新开', '样板', '停工', '停缓建'].map(label => ({ label, projects: inProgress.filter(item => item.状态 === label) })))
  if (key === 'completed-projects') return detailEntry('竣工项目', completed, '统计状态为“竣工”的项目。', '竣工项目数 = 状态为竣工的项目数量')
  if (key === 'started-this-year') return detailEntry('今年开工项目', new2026, '统计计划开工日期位于 2026 年的项目。', '2026年计划开工日期 ∈ [2026-01-01, 2026-12-31]')
  if (key === 'new-projects-2026') return detailEntry('2026年新开项目', new2026, '统计计划开工日期位于 2026 年的项目。', '2026年计划开工日期 ∈ [2026-01-01, 2026-12-31]')
  if (key === 'not-started-projects') return detailEntry('未开工项目', unstarted, '统计综合进度为 0 或处于中标、未进场、暂未开标状态的项目。', '未开工 = 综合进度为 0 或尚未进场的项目')
  if (key === 'in-progress-contracts') return detailEntry('在建合同额', inProgress, '统计在建项目合同造价，单位由万元转换为亿元。', '在建合同额 = Σ 在建项目造价 ÷ 10000', '亿元')
  if (key === 'new-contracts-2026') return detailEntry('2026年新签合同额', new2026, '统计 2026 年计划开工项目的合同造价。', '新签合同额 = Σ 2026年项目造价 ÷ 10000', '亿元')
  if (key === 'completed-output') return detailEntry('已完工产值', inProgress, '按项目合同额乘以综合形象进度估算已完工产值。', '已完工产值 = Σ（项目造价 × 综合进度）÷ 10000', '亿元')
  if (key === 'construction-completion') return detailEntry('在建完成度', inProgress, '统计在建项目的综合形象进度分布。', '项目完成度 = 当前综合形象进度', '个')
  if (key === 'risk-warning-projects') return groupEntry('风险预警项目', '统计台账中命中至少一项风险规则的项目。', '风险预警项目数 = 预警数 ≥ 1 的项目数量', [{ label: '高风险', projects: allProjects.filter(item => item.最高级别 === '高') }, { label: '中风险', projects: mediumRisk }])
  if (key === 'completion-contract-risk') return detailEntry('涉及竣工合同额', riskProjects, '统计存在风险预警的项目合同造价。', '涉及竣工合同额 = Σ 风险项目造价 ÷ 10000', '亿元')
  if (key === 'medium-risk-projects') return detailEntry('中风险项目', mediumRisk, '统计最高风险级别为“中”的项目。', '中风险项目数 = 最高级别为中风险的 project 数量')
  return warningEntry('全部预警')
}

export function createProvinceDrill(name) {
  const fullName = `${name.replace(/省|市|壮族自治区|回族自治区|维吾尔自治区|特别行政区/g, '')}`
  const list = allProjects.filter(item => item.省份 === fullName || item.省份 === name || item.省份.startsWith(name.replace(/省|市/g, '')))
  return detailEntry(`${name} · 项目分布`, list, '统计项目台账中该省（自治区、直辖市）的项目。', `项目省份 = ${name}`)
}

const regions = {
  华北: ['北京', '天津', '河北', '山西', '内蒙古'], 华东: ['山东', '江苏', '浙江', '安徽', '福建', '江西', '上海'],
  华中: ['河南', '湖北', '湖南'], 华南: ['广东', '广西', '海南'], 西部: ['重庆', '四川', '贵州', '云南', '西藏', '陕西', '甘肃', '青海', '宁夏', '新疆']
}
export function createRegionDrill(region, level = 'all') {
  const list = allProjects.filter(item => regions[region]?.includes(item.省份))
  const filtered = level === 'all' ? list : list.filter(item => (level === 'green' ? item.预警数 === 0 : level === 'red' ? item.最高级别 === '高' : item.最高级别 === '中'))
  const entry = detailEntry(`${region}区域${level === 'all' ? '项目' : `${{ red: '红色', yellow: '黄色', green: '绿色' }[level]}预警项目`}`, filtered, `按国内通用区域划分，统计${region}区域项目。`, `${region} = ${regions[region]?.join(' / ') || '—'}`)
  if (level === 'all') entry.breakdown = Object.entries(regions[region] || {}).map(([label]) => ({ label, value: list.filter(item => item.省份 === label).length, unit: '个', province: label }))
  entry.breakdownTotal = list.length
  return entry
}

export function createTrendDrill(monthIndex, signed, paid) {
  const month = String(monthIndex + 1).padStart(2, '0')
  const related = allProjects.filter((_, index) => index % 12 === monthIndex).slice(0, 8)
  const rows = [
    { name: `${month}月签约合同`, meta: '合同签约明细', value: `${signed} 亿元`, project: related[0] },
    { name: `${month}月付款记录`, meta: '合同付款明细', value: `${paid} 亿元`, project: related[1] }
  ].filter(row => row.project)
  return { title: `${month}月 · 合同签约与付款`, value: signed + paid, displayValue: (signed + paid).toFixed(2), unit: '亿元', description: '查看所选月份的签约合同与付款记录。', formula: '月度合计 = 签约金额 + 付款金额', note: '业务明细关联项目，可查看台账档案', rows }
}

export function createWarningTypeDrill(label) { return warningEntry(label) }
