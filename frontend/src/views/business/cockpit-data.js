const months = ['01月', '02月', '03月', '04月', '05月', '06月', '07月', '08月', '09月', '10月', '11月', '12月']
const palette = ['#3ba9f5', '#52d2c2', '#8d8bff', '#f3b95f', '#df789b', '#6b8cff']

export const marketConfig = {
  title: '市场经营 · 驾驶舱',
  description: '合同签订 → 履约结算 → 资金回收，全流程透视经营质量。',
  date: '数据周期：2026年12月',
  metrics: [
    { label: '合同总金额', value: 20.45, unit: '亿元', change: 8.6, note: '较上年同期' },
    { label: '已签订金额', value: 17.51, unit: '亿元', change: 12.4, note: '签订率 85.6%' },
    { label: '已结算金额', value: 8.81, unit: '亿元', change: 6.3, note: '结算率 70.1%' },
    { label: '已收回资金', value: 3.73, unit: '亿元', change: 4.2, note: '较上年同期' },
    { label: '在办法务案件', value: 11.99, unit: '件', decimals: 0, change: -8.1, note: '已结案 2 件' },
    { label: '已结案金额', value: .58, unit: '亿元', change: 15.7, note: '已结案共 2 件' }
  ],
  panels: [
    {
      title: '月度签约 / 回款趋势', subtitle: '单位：亿元｜签约金额与回款金额', span: 2, type: 'combo',
      legend: [{ key: 'bar', label: '签约金额', color: 'blue' }, { key: 'line', label: '回款金额', color: 'cyan' }], visible: { bar: true, line: true },
      chart: { labels: months, values: [.2, .5, .8, .6, .9, 1.1, .9, 1.2, 1.4, 1.3, 1.6, 1.9], lineValues: [.08, .12, .16, .21, .25, .28, .32, .36, .4, .48, .55, .62], barLabel: '签约金额', lineLabel: '回款金额', barUnit: '亿元', lineUnit: '亿元' }
    },
    {
      title: '合同类型金额分布', subtitle: '已签订合同金额', tag: '按签约金额 · 亿元', type: 'donut', center: '50', centerLabel: '合同总数',
      data: [{ label: '施工总承包', value: 3.99, unit: '亿', color: palette[0] }, { label: '专业分包', value: 2.19, unit: '亿', color: palette[1] }, { label: '材料采购', value: 4.17, unit: '亿', color: palette[2] }, { label: '设备采购', value: 2.07, unit: '亿', color: palette[3] }, { label: '租赁合同', value: 2.46, unit: '亿', color: palette[4] }, { label: '其他', value: 2.88, unit: '亿', color: palette[5] }]
    },
    {
      title: '未收回资金 TOP 10 合同', subtitle: '红色卡片为 TOP 3 重点关注', type: 'rank',
      data: [{ label: '星桥城市中心区酒店项目', value: .35 }, { label: '师大东路站 TOD 项目', value: .32 }, { label: '产业园区基础设施', value: .3 }, { label: '西岸艺术中心', value: .29 }, { label: '装饰产业园工程', value: .27 }, { label: '文体中心项目（一标段）', value: .25 }, { label: '智能产业园工程', value: .23 }, { label: '国际博览中心', value: .21 }, { label: '人才公寓工程（一标段）', value: .19 }, { label: '地铁上造项目', value: .18 }, { label: '科创产业园项目', value: .16 }]
    },
    {
      title: '法务案件阶段分布', subtitle: '全部在办案件阶段', tag: '共 12 件', type: 'bars',
      data: [{ label: '诉前保全', value: 4, unit: '件' }, { label: '诉中', value: 2, unit: '件' }, { label: '一审', value: 2, unit: '件' }, { label: '二审', value: 2, unit: '件' }, { label: '执行中', value: 1, unit: '件' }, { label: '已结案', value: 1, unit: '件' }]
    }
  ]
}

export const commercialConfig = {
  title: '商务采购 · 驾驶舱',
  description: '合同签订 → 供应链履约 → 分类协同，全过程管控采购成本。',
  date: '数据周期：2026年12月',
  layout: 'three-columns',
  metrics: [
    { label: '签约金额', value: 38.53, unit: '亿元', change: 12.6, note: '较上年同期' },
    { label: '合同数量', value: 1283, unit: '份', decimals: 0, change: -8.4, note: '较上年同期' },
    { label: '物资金额', value: 18.2, unit: '亿元', change: 14.2, note: '占比 47.2%' },
    { label: '物资合同数', value: 740, unit: '份', decimals: 0, change: -6.5, note: '履约率 96.5%' },
    { label: '劳务金额', value: 14.54, unit: '亿元', change: 17.7, note: '占比 37.7%' },
    { label: '劳务合同数', value: 437, unit: '份', decimals: 0, change: 3.2, note: '履约率 100%' },
    { label: '机械金额', value: 5.81, unit: '亿元', change: 15.1, note: '占比 15.1%' },
    { label: '机械合同数', value: 106, unit: '份', decimals: 0, change: 3.2, note: '履约率 98.3%' }
  ],
  panels: [
    {
      title: '月度签约金额与合同数', subtitle: '金额：亿元｜数量：份', span: 2, type: 'combo',
      legend: [{ key: 'bar', label: '签约金额', color: 'blue' }, { key: 'line', label: '合同数量', color: 'cyan' }], visible: { bar: true, line: true },
      chart: { labels: months, values: [1.8, 2.4, 2.2, 2.8, 3.1, 2.9, 3.3, 3.2, 3.6, 3.5, 3.8, 3.7], lineValues: [68, 92, 85, 106, 118, 110, 126, 119, 132, 128, 138, 131], barLabel: '签约金额', lineLabel: '合同数量', barUnit: '亿元', lineUnit: '份' }
    },
    {
      title: '三类合同金额结构', subtitle: '物资 / 劳务 / 机械', tag: '单位：亿元', type: 'donut',
      data: [{ label: '物资合同', value: 18.2, unit: '亿', color: palette[0] }, { label: '劳务合同', value: 14.54, unit: '亿', color: palette[1] }, { label: '机械合同', value: 5.81, unit: '亿', color: palette[2] }]
    },
    {
      title: '三类合同数量对比', subtitle: '物资 / 劳务 / 机械 · 份', type: 'columns',
      data: [{ label: '物资合同', value: 740 }, { label: '劳务合同', value: 437 }, { label: '机械合同', value: 106 }]
    },
    {
      title: '合同履约进度', subtitle: '按已履约 / 履约中 / 逾期统计', tag: '共 1283 份', type: 'donut',
      data: [{ label: '已履约', value: 1183, unit: '份', color: palette[0] }, { label: '履约中', value: 78, unit: '份', color: palette[1] }, { label: '逾期', value: 22, unit: '份', color: palette[3] }]
    },
    {
      title: '合同金额区间分布', subtitle: '按合同金额区间统计数量', tag: '共 1283 份', type: 'columns',
      data: [{ label: '0-50万', value: 486 }, { label: '50-200万', value: 412 }, { label: '200-500万', value: 216 }, { label: '500万以上', value: 98 }, { label: '1000万以上', value: 54 }]
    }
  ]
}

export const deliveryConfig = {
  title: '生产履约 · 驾驶舱',
  description: '聚焦危大工程、隐患闭环与项目风险，守牢安全生产和稳定履约底线。',
  date: '数据周期：2026年12月',
  metricGroups: [
    {
      title: '事故与危大工程', subtitle: '源头防控 · 方案审批',
      items: [
        { label: '生产安全事故数', value: 0, unit: '起', decimals: 0, change: 0, status: 'good', note: '全年安全生产零事故', icon: 'Warning' },
        { label: '危大工程方案审批率', value: 100, unit: '%', decimals: 1, change: 0, status: 'good', note: '应审 36 项 · 已审 36 项', icon: 'DocumentChecked' }
      ]
    },
    {
      title: '检查与隐患闭环', subtitle: '隐患排查 · 整改督办',
      items: [
        { label: '重大隐患闭环率', value: 98.6, unit: '%', decimals: 1, change: 1.8, status: 'good', note: '已闭环 71 项 · 在办 1 项', icon: 'CircleCheck' },
        { label: '安全隐患未整改数', value: 12, unit: '项', decimals: 0, change: -3, status: 'warning', note: '其中一般隐患 11 项', icon: 'Warning' },
        { label: '零容忍隐患数', value: 4, unit: '项', decimals: 0, change: -2, status: 'good', note: '已全部落实临时管控', icon: 'Lock' },
        { label: '上级检查问题整改闭环率', value: 96.8, unit: '%', decimals: 1, change: 2.4, status: 'good', note: '已闭环 60 项 · 在办 2 项', icon: 'Finished' }
      ]
    },
    {
      title: '风险与稳定', subtitle: '项目预警 · 资金支付',
      items: [
        { label: '风险项目数', value: 18, unit: '个', decimals: 0, change: -2, status: 'warning', note: '一级风险 3 个 · 二级 15 个', icon: 'DataAnalysis' },
        { label: '在建项目数', value: 86, unit: '个', decimals: 0, change: 6, status: 'neutral', note: '华东 28 · 华北 24 · 其他 34', icon: 'OfficeBuilding' },
        { label: '预警闭环率', value: 92.5, unit: '%', decimals: 1, change: 3.1, status: 'good', note: '已闭环 74 条 · 在办 6 条', icon: 'Bell' },
        { label: '农民工工资按月支付率', value: 100, unit: '%', decimals: 1, change: 0, status: 'good', note: '本月工资已足额按时支付', icon: 'Money' }
      ]
    }
  ],
  panels: [
    {
      title: '隐患检查与整改趋势', subtitle: '检查发现隐患与完成整改对比', span: 2, type: 'combo',
      legend: [{ key: 'bar', label: '发现隐患', color: 'blue' }, { key: 'line', label: '完成整改', color: 'cyan' }], visible: { bar: true, line: true },
      chart: { labels: months, values: [86, 72, 95, 83, 68, 91, 76, 88, 70, 82, 64, 58], lineValues: [80, 70, 92, 81, 66, 88, 74, 85, 68, 79, 62, 56], barLabel: '发现隐患', lineLabel: '完成整改', barUnit: '项', lineUnit: '项' }
    },
    {
      title: '隐患整改状态', subtitle: '全部隐患闭环情况', tag: '共 83 项', type: 'donut', center: '96.4', centerLabel: '整改闭环率',
      data: [{ label: '已整改', value: 80, unit: '项', color: palette[0] }, { label: '整改中', value: 11, unit: '项', color: palette[1] }, { label: '待督办', value: 1, unit: '项', color: palette[3] }]
    },
    {
      title: '隐患等级分布', subtitle: '按隐患等级统计在办数量', tag: '共 12 项', type: 'bars',
      data: [{ label: '一般隐患', value: 8, unit: '项' }, { label: '较大隐患', value: 2, unit: '项' }, { label: '重大隐患', value: 1, unit: '项' }, { label: '零容忍隐患', value: 1, unit: '项' }]
    },
    {
      title: '区域在建项目与风险项目', subtitle: '项目总量及风险项目分布', type: 'columns', tag: '在建 86 个',
      data: [{ label: '华东区域', value: 28 }, { label: '华北区域', value: 24 }, { label: '华南区域', value: 16 }, { label: '西部区域', value: 18 }]
    },
    {
      title: '风险项目等级分布', subtitle: '按项目风险等级统计', tag: '共 18 个', type: 'donut', center: '18', centerLabel: '风险项目',
      data: [{ label: '一级风险', value: 3, unit: '个', color: palette[3] }, { label: '二级风险', value: 9, unit: '个', color: palette[0] }, { label: '三级风险', value: 6, unit: '个', color: palette[1] }]
    },
    {
      title: '农民工工资支付情况', subtitle: '近 6 个月工资支付及时性', tag: '按月支付率 100%', type: 'bars',
      data: [{ label: '7月', value: 100, unit: '%' }, { label: '8月', value: 100, unit: '%' }, { label: '9月', value: 100, unit: '%' }, { label: '10月', value: 100, unit: '%' }, { label: '11月', value: 100, unit: '%' }, { label: '12月', value: 100, unit: '%' }]
    }
  ]
}

export const regionOptions = ['全国', '华北区域', '华东区域', '华南区域', '华中区域', '西南区域', '西北区域', '东北区域']
const regionStats = {
  '全国': { newRate: 86.5, reserve: 42.8, secondary: 28.6, bid: 32.4, outputRate: 91.2, gap: 16, delayed: 9, completion: 88.6, sign: [2.2, 2.8, 2.5, 3.1, 3.4, 3.2, 3.8, 3.6, 4.1, 3.9, 4.3, 4.5], output: [2.8, 3.1, 3.5, 3.3, 3.8, 4.0, 3.7, 4.2, 4.0, 4.5, 4.3, 4.8] },
  '华北区域': { newRate: 82.6, reserve: 7.8, secondary: 31.2, bid: 35.1, outputRate: 89.5, gap: 3, delayed: 2, completion: 86.8, sign: [.4, .5, .4, .6, .7, .6, .7, .6, .8, .7, .8, .9], output: [.5, .6, .6, .7, .7, .8, .7, .8, .8, .9, .8, 1.0] },
  '华东区域': { newRate: 91.8, reserve: 10.6, secondary: 26.4, bid: 30.8, outputRate: 94.2, gap: 2, delayed: 1, completion: 92.5, sign: [.6, .7, .6, .8, .9, .8, 1.0, .9, 1.1, 1.0, 1.2, 1.3], output: [.7, .8, .9, .8, 1.0, 1.1, 1.0, 1.1, 1.1, 1.2, 1.2, 1.3] },
  '华南区域': { newRate: 88.4, reserve: 6.9, secondary: 25.8, bid: 33.6, outputRate: 92.1, gap: 2, delayed: 1, completion: 90.2, sign: [.5, .6, .5, .7, .7, .7, .8, .7, .9, .8, .9, 1.0], output: [.6, .7, .7, .8, .8, .9, .8, .9, .9, 1.0, 1.0, 1.1] },
  '华中区域': { newRate: 85.2, reserve: 5.4, secondary: 30.5, bid: 34.2, outputRate: 90.3, gap: 3, delayed: 2, completion: 87.6, sign: [.3, .4, .3, .5, .5, .5, .6, .5, .6, .6, .7, .7], output: [.4, .4, .5, .5, .5, .6, .5, .6, .6, .7, .6, .7] },
  '西南区域': { newRate: 83.7, reserve: 5.2, secondary: 29.1, bid: 31.5, outputRate: 88.6, gap: 3, delayed: 1, completion: 85.9, sign: [.3, .4, .3, .5, .5, .4, .6, .5, .6, .6, .6, .7], output: [.4, .4, .5, .5, .5, .6, .5, .6, .6, .7, .6, .7] },
  '西北区域': { newRate: 79.5, reserve: 3.6, secondary: 27.3, bid: 29.7, outputRate: 86.4, gap: 2, delayed: 1, completion: 83.2, sign: [.2, .3, .2, .4, .4, .3, .5, .4, .5, .4, .5, .5], output: [.3, .3, .4, .4, .4, .5, .4, .5, .5, .5, .5, .6] },
  '东北区域': { newRate: 77.8, reserve: 3.3, secondary: 24.6, bid: 28.9, outputRate: 84.7, gap: 1, delayed: 1, completion: 81.5, sign: [.2, .2, .2, .3, .3, .3, .3, .3, .4, .3, .4, .4], output: [.3, .3, .3, .4, .4, .4, .4, .4, .5, .4, .5, .5] }
}

export const buildRegionConfig = (region = '全国') => {
  const data = regionStats[region] || regionStats['全国']
  const compare = regionOptions.slice(1).map(name => ({ label: name.replace('区域', ''), value: Number(regionStats[name].newRate.toFixed(1)) }))
  const outputCompare = regionOptions.slice(1).map(name => ({ label: name.replace('区域', ''), value: Number(regionStats[name].outputRate.toFixed(1)) }))
  return {
    title: '片区管理 · 驾驶舱',
    description: '以区域为经营单元，透视商机、签约、产值与竣工，推动区域均衡发展。',
    date: `数据周期：2026年12月 · ${region}`,
    region, regionOptions,
    metricGroups: [
      {
        title: 'J1 区域经营', subtitle: '商机储备 · 签约转化',
        items: [
          { label: '区域新签合同额完成率', value: data.newRate, unit: '%', decimals: 1, change: 3.2, status: data.newRate >= 85 ? 'good' : 'warning', note: `年度目标完成 ${data.newRate}%`, icon: 'DocumentChecked' },
          { label: '区域商机储备额', value: data.reserve, unit: '亿元', decimals: 1, change: 8.6, status: 'good', note: '重点跟踪商机 126 项', icon: 'Coin' },
          { label: '二次经营签约占比', value: data.secondary, unit: '%', decimals: 1, change: 1.8, status: 'good', note: '较上年同期提升 1.8%', icon: 'Refresh' },
          { label: '中标率', value: data.bid, unit: '%', decimals: 1, change: -1.2, status: 'warning', note: '投标 218 项 · 中标 71 项', icon: 'Trophy' }
        ]
      },
      {
        title: 'J2 产值与竣工', subtitle: '产值转化 · 竣工履约',
        items: [
          { label: '区域产值完成率', value: data.outputRate, unit: '%', decimals: 1, change: 2.6, status: data.outputRate >= 90 ? 'good' : 'warning', note: `年度产值目标完成 ${data.outputRate}%`, icon: 'TrendCharts' },
          { label: '产值缺口项目数', value: data.gap, unit: '个', decimals: 0, change: -2, status: 'warning', note: '已纳入重点督办清单', icon: 'Warning' },
          { label: '竣工滞后项目数', value: data.delayed, unit: '个', decimals: 0, change: -1, status: 'good', note: '均已制定纠偏计划', icon: 'Clock' },
          { label: '年度竣工率', value: data.completion, unit: '%', decimals: 1, change: 4.1, status: data.completion >= 88 ? 'good' : 'warning', note: '应竣工项目已闭环', icon: 'CircleCheck' }
        ]
      }
    ],
    panels: [
      {
        title: `${region} · 月度签约与产值趋势`, subtitle: '签约额与产值对比 · 单位：亿元', span: 2, type: 'combo',
        legend: [{ key: 'bar', label: '新签合同额', color: 'blue' }, { key: 'line', label: '项目产值', color: 'cyan' }], visible: { bar: true, line: true },
        chart: { labels: months, values: data.sign, lineValues: data.output, barLabel: '新签合同额', lineLabel: '项目产值', barUnit: '亿元', lineUnit: '亿元' }
      },
      {
        title: '区域新签合同额完成率对比', subtitle: '七大区域年度目标完成情况', tag: '全国 86.5%', type: 'bars',
        data: compare.map(item => ({ ...item, unit: '%' }))
      },
      {
        title: '二次经营签约结构', subtitle: '二次经营与新增项目签约占比', tag: `${data.secondary}%`, type: 'donut', center: `${data.secondary}%`, centerLabel: '二次经营占比',
        data: [{ label: '二次经营签约', value: data.secondary, unit: '%', color: palette[0] }, { label: '新增项目签约', value: Number((100 - data.secondary).toFixed(1)), unit: '%', color: palette[1] }]
      },
      {
        title: '区域产值完成率对比', subtitle: '七大区域年度产值目标完成情况', tag: '全国 91.2%', type: 'columns',
        data: outputCompare.map(item => ({ ...item, unit: '%' }))
      },
      {
        title: '中标项目类型分布', subtitle: '按中标项目类型统计', tag: '共 71 项', type: 'donut', center: '71', centerLabel: '中标项目',
        data: [{ label: '公共建筑', value: 26, unit: '项', color: palette[0] }, { label: '商业办公', value: 18, unit: '项', color: palette[1] }, { label: '产业园区', value: 14, unit: '项', color: palette[2] }, { label: '城市更新', value: 8, unit: '项', color: palette[3] }, { label: '其他', value: 5, unit: '项', color: palette[5] }]
      },
      {
        title: '产值缺口与竣工滞后项目', subtitle: '重点关注项目数量', tag: '已全部制定纠偏计划', type: 'columns',
        data: [{ label: '产值缺口项目', value: data.gap }, { label: '竣工滞后项目', value: data.delayed }]
      }
    ]
  }
}

const trend = (a, b) => ({
  labels: ['01月', '02月', '03月', '04月', '05月', '06月', '07月', '08月', '09月', '10月', '11月'],
  series: [{ label: '设计检查', values: a, color: '#4aa8ff' }, { label: '施工检查', values: b, color: '#55d6bd' }]
})
export const designConfig = {
  title: '设计管理 · 驾驶舱',
  description: '设计策划 → 设计检查 → 施工检查 → 竣工验收，全流程质量问题闭环。',
  date: '数据周期：2026年11月',
  layout: 'design',
  metrics: [
    { label: '检查项目', value: 145, unit: '项', decimals: 0, change: 4, note: '本月新增 4 项' },
    { label: '双环节问题总数', value: 5287, unit: '件', decimals: 0, change: 11.9, note: '较上月 +11.9%' },
    { label: '设计责任人', value: 76, unit: '人', decimals: 0, change: 4, note: '本月新增 4 人' },
    { label: '整改问题', value: 48.5, unit: '万项次', change: -20.3, note: '较上月 -20.3%' },
    { label: '巡检问题', value: 11.9, unit: '项次', change: 14.2, note: '较上月 +14.2%' },
    { label: '隐患问题', value: 20, unit: '项', decimals: 0, change: -7.4, note: '较上月 -7.4%' }
  ],
  flow: {
    title: '设计管理四环节闭环', subtitle: '策划 → 检查 → 施工 → 验收（PDCA）',
    items: [
      { name: '设计策划', en: 'PLAN', value: 4176, note: '涉及 88 项 · 46 人' },
      { name: '设计检查', en: 'INSPECT', value: 1126, note: '涉及 85 项 · 40 人' },
      { name: '施工检查', en: 'FIELD', value: 1198, note: '涉及 89 项 · 77 人' },
      { name: '竣工验收', en: 'REWARD', value: 114, note: '涉及 82 项 · 42 人' }
    ]
  },
  panels: [
    {
      title: '全局：双环节趋势', subtitle: '设计检查 vs 施工检查', type: 'lines',
      legend: [{ key: 'a', label: '设计检查', color: 'blue' }, { key: 'b', label: '施工检查', color: 'cyan' }], visible: { a: true, b: true },
      data: [trend([120, 180, 150, 260, 210, 320, 280, 390, 350, 420, 380], [160, 220, 190, 300, 260, 360, 310, 430, 380, 470, 420])]
    },
    {
      title: '装饰专业：双环节趋势', subtitle: '设计检查 vs 施工检查', type: 'lines',
      legend: [{ key: 'a', label: '设计检查', color: 'blue' }, { key: 'b', label: '施工检查', color: 'cyan' }], visible: { a: true, b: true },
      data: [trend([80, 120, 100, 180, 150, 220, 190, 260, 240, 290, 260], [110, 150, 130, 210, 180, 250, 220, 300, 270, 320, 290])]
    },
    {
      title: '幕墙专业：双环节趋势', subtitle: '设计检查 vs 施工检查', type: 'lines',
      legend: [{ key: 'a', label: '设计检查', color: 'blue' }, { key: 'b', label: '施工检查', color: 'cyan' }], visible: { a: true, b: true },
      data: [trend([40, 60, 50, 80, 60, 100, 90, 130, 110, 130, 120], [50, 70, 60, 90, 80, 110, 90, 130, 110, 150, 130])]
    },
    {
      title: '设计检查·高频问题 TOP 6', subtitle: '共 1126 件｜ TOP6 合计 4176 件次', type: 'rank', tag: 'TOP 6', unit: '次',
      data: [{ label: '设计说明与图纸不一致', value: 2100 }, { label: '节点做法不明确', value: 1988 }, { label: '材料选型标注缺失', value: 1680 }, { label: '尺寸标注不完整', value: 1420 }, { label: '专业接口存在遗漏', value: 1260 }, { label: '设计变更不及时', value: 1100 }]
    },
    {
      title: '设计检查·问题类型占比', subtitle: '共 1126 件', type: 'donut', center: '1126', centerLabel: '问题总数',
      data: [{ label: '图纸问题', value: 410, unit: '件', color: palette[0] }, { label: '材料问题', value: 290, unit: '件', color: palette[1] }, { label: '尺寸问题', value: 198, color: palette[2] }, { label: '专业接口', value: 126, unit: '件', color: palette[3] }, { label: '其他', value: 102, unit: '件', color: palette[5] }]
    },
    {
      title: '施工检查·高频问题 TOP 6', subtitle: '共 1198 件｜ TOP6 合计 5287 件次', type: 'rank', tag: 'TOP 6', unit: '次',
      data: [{ label: '施工整改闭环不及时', value: 1988 }, { label: '材料进场验收不规范', value: 1760 }, { label: '施工与设计图纸不符', value: 1520 }, { label: '关键工序验收缺失', value: 1280 }, { label: '现场成品保护不足', value: 1060 }, { label: '设计交底记录不完整', value: 920 }]
    },
    {
      title: '施工检查·问题类型占比', subtitle: '共 1198 件', type: 'donut', center: '1198', centerLabel: '问题总数',
      data: [{ label: '质量问题', value: 458, unit: '件', color: palette[0] }, { label: '材料问题', value: 326, unit: '件', color: palette[1] }, { label: '进度问题', value: 214, unit: '件', color: palette[2] }, { label: '安全问题', value: 118, unit: '件', color: palette[3] }, { label: '其他', value: 82, unit: '件', color: palette[5] }]
    }
  ]
}
