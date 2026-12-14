export const REPORT_MONTH = '2026-12'
export const MONTHS = Array.from({ length: 12 }, (_, index) => `2026-${String(index + 1).padStart(2, '0')}`)
export const STAGES = ['前期准备', '基础施工', '主体结构', '装饰安装', '竣工验收', '结算阶段']
const STORAGE_KEY = 'commercial_project_ledger_v1'

const random = seed => {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

const pick = (rng, list) => list[Math.floor(rng() * list.length)]
const sum = (list, getter) => list.reduce((total, item) => total + Number(getter(item) || 0), 0)
const round = value => Math.round(Number(value) || 0)
const percent = (value, total) => total ? Math.round(Number(value) / Number(total) * 1000) / 10 : 0
const dateText = date => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const buildProjects = () => {
  const rng = random(20261214)
  const districts = ['历下区', '市中区', '槐荫区', '天桥区', '历城区', '长清区', '章丘区', '济阳区', '莱芜区', '钢城区', '平阴县', '商河县', '高新区', '起步区']
  const topics = ['科创产业园', '城市更新安置房', '中央商务区综合体', '人才公寓', '综合管廊', '市政道路提升', '文体中心', '医院改扩建', '标准化厂房', '污水处理及管网', '智慧物流园', '老旧小区改造', '河道综合治理', '公共停车场', '邻里服务中心', '学校新建', '轨道交通配套', '保障性住房', '产业研发基地', '供水加压站']
  const types = ['房屋建筑', '市政工程', '产业园区', '道路桥梁', '水利水务', '机电安装', '装饰装修']
  const units = ['济南泉城建设发展有限公司', '济南城发置业有限公司', '济南历下控股建设有限公司', '济南高新建设投资有限公司', '济南起步区建设发展有限公司', '济南市中城市发展集团有限公司', '济南槐荫城建开发有限公司', '济南章丘建设投资有限公司', '济南轨道交通建设有限公司', '济南水务建设有限公司']
  const surnames = '王李张刘陈杨黄赵周吴徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤'.split('')
  const givenNames = ['伟', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀霞', '平', '刚', '建国', '志强', '晓东', '宇', '晨', '博', '浩然', '嘉宁', '一鸣', '文辉', '春梅', '海峰', '振华', '永强', '立新', '思远', '雨泽', '嘉怡', '欣怡', '俊杰', '鹏程', '雪松', '国庆', '家豪', '晨曦']
  const names = []
  while (names.length < 50) {
    const name = pick(rng, surnames) + pick(rng, givenNames)
    if (!names.includes(name)) names.push(name)
  }
  const suffixes = ['一期工程', '二期工程', 'A 区项目', 'B 区项目', '总承包工程', '新建项目']

  return Array.from({ length: 50 }, (_, index) => {
    const id = `JN-${String(index + 1).padStart(3, '0')}`
    const district = districts[index % districts.length]
    const name = `济南${district}${topics[(index * 7 + 3) % topics.length]}${suffixes[index % suffixes.length]}`
    const contract = Math.round((2800 + rng() * 35500) / 10) * 10
    const signSeed = rng()
    const signProgress = signSeed < .76 ? 100 : signSeed < .9 ? 60 + Math.round(rng() * 30) : 20 + Math.round(rng() * 30)
    const signStatus = signProgress === 100 ? '已签约' : signProgress >= 60 ? '签约中' : '意向洽谈'
    const signDateValue = new Date(2025, 7 + Math.floor(rng() * 11), 1 + Math.floor(rng() * 27))
    const endDateValue = new Date(signDateValue.getTime() + (540 + rng() * 420) * 86400000)
    const slowPay = index % 5 === 2
    const openingSettlement = rng() < .45 ? round(contract * (.06 + rng() * .2)) : 0
    const openingCollection = round(openingSettlement * (slowPay ? .3 + rng() * .2 : .62 + rng() * .28))
    const tier = index % 7 === 0 ? 'slow' : index % 4 === 0 ? 'fast' : 'normal'
    const cap = contract * (tier === 'fast' ? 1.04 : .93)
    const base = tier === 'fast' ? .055 : tier === 'slow' ? .008 : .022
    const span = tier === 'fast' ? .05 : tier === 'slow' ? .014 : .052
    const settle = {}
    const collect = {}
    let cumulativeSettlement = openingSettlement
    let cumulativeCollection = openingCollection
    const startMonth = Math.floor(rng() * 2)

    for (let monthIndex = startMonth; monthIndex <= 10; monthIndex += 1) {
      const month = MONTHS[monthIndex]
      const room = Math.max(0, cap - cumulativeSettlement)
      const settlement = round(Math.min(room, contract * (base + rng() * span)))
      settle[month] = settlement
      cumulativeSettlement += settlement
      const collection = round(Math.min(Math.max(0, cumulativeSettlement * .98 - cumulativeCollection), settlement * (slowPay ? .25 + rng() * .22 : .55 + rng() * .38) + (monthIndex > 0 ? settle[MONTHS[monthIndex - 1]] * (slowPay ? .05 : .12) : 0)))
      collect[month] = collection
      cumulativeCollection += collection
    }

    const reported = rng() < .62
    if (reported) {
      const room = Math.max(0, cap - cumulativeSettlement)
      const settlement = round(Math.min(room, contract * (base + rng() * span)))
      settle[REPORT_MONTH] = settlement
      cumulativeSettlement += settlement
      collect[REPORT_MONTH] = round(Math.min(Math.max(0, cumulativeSettlement * .98 - cumulativeCollection), settlement * (slowPay ? .2 + rng() * .25 : .5 + rng() * .4)))
    }

    const totalSettlement = cumulativeSettlement
    const progress = Math.min(99, Math.round(totalSettlement / contract * 100 + rng() * 7))
    const stage = progress < 15 ? '前期准备' : progress < 35 ? '基础施工' : progress < 60 ? '主体结构' : progress < 80 ? '装饰安装' : progress < 93 ? '竣工验收' : '结算阶段'
    const final = { status: '未开始', amount: 0, date: '', note: '按合同约定，竣工后启动结算编制' }
    if (progress >= 84 && rng() < .72) {
      final.status = '已审定'
      final.amount = round(totalSettlement * (1 + rng() * .05))
      final.date = `2026-${String(6 + Math.floor(rng() * 5)).padStart(2, '0')}-${String(1 + Math.floor(rng() * 27)).padStart(2, '0')}`
      final.note = '结算已审定，按审定金额办理尾款回收'
    } else if (progress >= 76) {
      final.status = '编制中'
      final.note = '结算资料编制中，暂按累计过程结算计量'
    }
    const inviteSeed = rng()
    const inviteStatus = inviteSeed < .68 ? 'accepted' : inviteSeed < .9 ? 'pending' : 'none'

    return {
      id,
      name,
      district,
      type: types[(index * 3 + 1) % types.length],
      unit: units[(index * 4 + 2) % units.length],
      address: `济南市${district}（项目现场）`,
      manager: names[index],
      phone: `1${[3, 5, 7, 8][index % 4]}${[5, 6, 7, 8, 9][index % 5]}****${1000 + Math.floor(rng() * 8999)}`,
      contract,
      signProgress,
      signStatus,
      signDate: dateText(signDateValue),
      planEnd: dateText(endDateValue),
      stage,
      progress,
      openingSettlement,
      openingCollection,
      settle,
      collect,
      final,
      invite: {
        status: inviteStatus,
        code: `INV-${String(index + 1).padStart(3, '0')}-${Math.floor(rng() * 1679616).toString(36).toUpperCase().padStart(4, '0')}`
      },
      remark: '合同约定按月办理过程结算，进度款按审定结算额的 80%~95% 支付，质保金 3% 于缺陷责任期满后返还。'
    }
  })
}

export const calcProject = project => {
  const settlement = Number(project.openingSettlement || 0) + sum(MONTHS, month => project.settle?.[month])
  const collection = Number(project.openingCollection || 0) + sum(MONTHS, month => project.collect?.[month])
  const basis = project.final?.status === '已审定' && Number(project.final?.amount) > 0 ? Number(project.final.amount) : settlement
  return {
    settlement,
    collection,
    basis,
    outstanding: Math.max(0, basis - collection),
    rate: percent(collection, basis)
  }
}

export const getTotals = projects => {
  const totals = projects.reduce((result, project) => {
    const calculated = calcProject(project)
    result.contract += Number(project.contract) || 0
    result.settlement += calculated.settlement
    result.collection += calculated.collection
    result.outstanding += calculated.outstanding
    return result
  }, { contract: 0, settlement: 0, collection: 0, outstanding: 0 })
  totals.rate = percent(totals.collection, totals.settlement)
  return totals
}

export const loadCommercialProjects = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch { /* 本地存储不可用时使用初始数据 */ }
  const initial = buildProjects()
  saveCommercialProjects(initial)
  return initial
}

export const saveCommercialProjects = projects => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  } catch { /* 存储不可用时仍保留当前页面会话数据 */ }
}

export const formatMoney = value => (Number(value) || 0).toLocaleString('zh-CN', { maximumFractionDigits: 0 })
export const toYi = value => (Number(value) || 0) / 10000
export const formatYi = value => toYi(value).toFixed(2)
export const formatRate = value => (Number(value) || 0).toFixed(1)
