import { projects } from './project-ledger-data'

const regionProvinces = {
  华北: ['北京', '天津', '河北', '山西', '内蒙古'],
  华东: ['山东', '江苏', '浙江', '安徽', '福建', '江西', '上海'],
  华南: ['广东', '广西', '海南'],
  华中: ['河南', '湖北', '湖南'],
  西南: ['重庆', '四川', '贵州', '云南', '西藏'],
  西北: ['陕西', '甘肃', '青海', '宁夏', '新疆'],
  东北: ['辽宁', '吉林', '黑龙江']
}

const formatValue = (value, unit = '') => `${Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 2 })}${unit ? ` ${unit}` : ''}`
const projectCost = project => ((Number(project.造价) || 0) / 10000).toFixed(2)
const projectPool = region => {
  const name = String(region || '全国').replace('区域', '')
  if (name === '全国') return projects
  const provinces = regionProvinces[name]
  return provinces ? projects.filter(item => provinces.includes(item.省份)) : projects
}

const rowsFor = (label, value, unit, context = {}, count = 6) => {
  const pool = projectPool(context.region)
  const offset = Math.abs(String(label).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)) % Math.max(pool.length, 1)
  const list = Array.from({ length: Math.min(count, pool.length) }, (_, index) => pool[(offset + index) % pool.length])
  return list.map(project => ({
    name: context.nameAsProject ? project.项目名称 : label,
    meta: `${project.项目名称} · ${project.经理部} · ${project.省份} · ${project.状态}`,
    value: unit === '亿元' || unit === '亿' ? `${projectCost(project)} 亿元` : formatValue(value, unit),
    project
  }))
}

const baseEntry = ({ title, value, unit = '个', description, formula, note = '', rows = [], breakdown = [], breakdownTotal }) => ({
  title,
  value,
  displayValue: Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 2 }),
  unit,
  description,
  formula,
  note,
  rows,
  breakdown,
  breakdownTotal: breakdownTotal ?? breakdown.reduce((sum, item) => sum + Number(item.value || 0), 0)
})

const metricEntry = (metric, context) => baseEntry({
  title: metric.label,
  value: metric.value,
  unit: metric.unit,
  description: `${context.domain || '业务'}驾驶舱指标“${metric.label}”的统计说明，明细关联现有项目台账。`,
  formula: metric.note || `${metric.label} = 当前统计周期内符合口径的业务记录汇总`,
  note: `${context.region || '全国'} · 点击项目可打开台账档案`,
  rows: rowsFor(metric.label, metric.value, metric.unit, { ...context, nameAsProject: true }, 8)
})

const itemEntry = (panel, item, context) => baseEntry({
  title: `${panel.title} · ${item.label}`,
  value: item.value,
  unit: item.unit || panel.unit || (panel.type === 'combo' ? panel.chart?.barUnit : ''),
  description: `查看“${panel.title}”中“${item.label}”的业务构成与关联项目。`,
  formula: `${item.label} = 当前统计周期内该分类的汇总值`,
  note: `${context.region || '全国'} · 明细关联项目台账`,
  rows: rowsFor(item.label, item.value, item.unit || panel.unit || '', context, 8)
})

const panelParts = (panel, context) => {
  if (panel.type === 'combo') {
    return panel.chart.labels.map((label, index) => ({
      label,
      value: panel.chart.values[index],
      unit: panel.chart.barUnit,
      monthIndex: index,
      description: `${panel.title} · ${label}`,
      formula: `${label}${panel.chart.barLabel} = ${panel.chart.values[index]} ${panel.chart.barUnit}`,
      rows: [
        { name: `${label} · ${panel.chart.barLabel}`, meta: `${context.domain || '业务'}明细`, value: formatValue(panel.chart.values[index], panel.chart.barUnit), project: projectPool(context.region)[index % Math.max(projectPool(context.region).length, 1)] },
        ...(panel.chart.lineValues?.[index] == null ? [] : [{ name: `${label} · ${panel.chart.lineLabel}`, meta: `${context.domain || '业务'}明细`, value: formatValue(panel.chart.lineValues[index], panel.chart.lineUnit), project: projectPool(context.region)[(index + 1) % Math.max(projectPool(context.region).length, 1)] }])
      ]
    }))
  }
  if (panel.type === 'lines') {
    const item = panel.data[0]
    return item.labels.map((label, index) => ({
      label,
      value: item.series.reduce((sum, series) => sum + series.values[index], 0),
      unit: '次',
      monthIndex: index,
      description: `${panel.title} · ${label}`,
      formula: `${label}检查问题 = 设计检查 + 施工检查`,
      rows: item.series.map(series => ({ name: `${label} · ${series.label}`, meta: `${context.domain || '业务'}检查明细`, value: formatValue(series.values[index], '次'), project: projectPool(context.region)[index % Math.max(projectPool(context.region).length, 1)] }))
    }))
  }
  return (panel.data || []).map(item => ({
    label: item.label,
    value: item.value,
    unit: item.unit || panel.unit || '',
    description: `${panel.title}中“${item.label}”的明细。`,
    formula: `${item.label} = ${formatValue(item.value, item.unit || panel.unit || '')}`,
    rows: rowsFor(item.label, item.value, item.unit || panel.unit || '', context, 6)
  }))
}

const panelEntry = (panel, context) => {
  const breakdown = panelParts(panel, context)
  const total = breakdown.reduce((sum, item) => sum + Number(item.value || 0), 0)
  const unit = panel.type === 'combo' ? panel.chart.barUnit : panel.type === 'donut' ? panel.data[0]?.unit || '' : panel.unit || (panel.type === 'columns' ? '个' : '')
  return baseEntry({
    title: panel.title,
    value: total,
    unit,
    description: `${panel.subtitle || '当前分析模块'}。点击构成可继续查看该维度下的业务明细。`,
    formula: `模块合计 = ${breakdown.map(item => item.label).join(' + ') || '当前模块汇总值'}`,
    note: `${context.region || '全国'} · ${context.domain || '业务'}数据`,
    breakdown,
    breakdownTotal: total,
    rows: []
  })
}

const monthEntry = (panel, index, context) => {
  const part = panelParts(panel, context)[index]
  return baseEntry({
    title: `${panel.title} · ${part.label}`,
    value: part.value,
    unit: part.unit,
    description: part.description,
    formula: part.formula,
    note: `${context.region || '全国'} · 点击明细可查看关联项目档案`,
    rows: part.rows
  })
}

const flowEntry = (flow, item, context) => baseEntry({
  title: `${flow.title} · ${item.name}`,
  value: item.value,
  unit: '项',
  description: `${flow.subtitle}中“${item.name}”环节的业务明细。`,
  formula: `${item.name}数量 = ${item.value} 项`,
  note: item.note,
  rows: rowsFor(item.name, item.value, '项', { ...context, nameAsProject: true }, 8)
})

export const createCockpitMetricDrill = (metric, context = {}) => metricEntry(metric, context)
export const createCockpitPanelDrill = (panel, context = {}) => panelEntry(panel, context)
export const createCockpitItemDrill = (panel, item, context = {}) => itemEntry(panel, item, context)
export const createCockpitMonthDrill = (panel, index, context = {}) => monthEntry(panel, index, context)
export const createCockpitFlowDrill = (flow, item, context = {}) => flowEntry(flow, item, context)

export const createCockpitPartDrill = (part, context = {}) => baseEntry({
  title: part.label,
  value: part.value,
  unit: part.unit,
  description: part.description || '当前构成维度下的业务明细。',
  formula: part.formula || `${part.label} = ${formatValue(part.value, part.unit || '')}`,
  note: `${context.region || '全国'} · 点击明细可查看关联项目档案`,
  rows: part.rows || rowsFor(part.label, part.value, part.unit || '', context, 8)
})
