import Mock from 'mockjs'

const coaches = [
  { id: 1, coachNo: 'COACH001', name: '王教练', level: '高级教练', pricePerHour: 150, commissionRate: 0.25 },
  { id: 2, coachNo: 'COACH002', name: '李教练', level: '中级教练', pricePerHour: 100, commissionRate: 0.2 },
  { id: 3, coachNo: 'COACH003', name: '张教练', level: '高级教练', pricePerHour: 180, commissionRate: 0.25 }
]

const commissionStats = []

for (let month = 1; month <= 12; month++) {
  coaches.forEach(coach => {
    const totalHours = Math.floor(Math.random() * 100) + 20
    const totalRevenue = totalHours * coach.pricePerHour
    const commissionAmount = Math.round(totalRevenue * coach.commissionRate * 100) / 100
    
    commissionStats.push({
      id: commissionStats.length + 1,
      coachId: coach.id,
      coachNo: coach.coachNo,
      coachName: coach.name,
      level: coach.level,
      month: `2024-${String(month).padStart(2, '0')}`,
      totalHours,
      totalRevenue,
      commissionRate: coach.commissionRate,
      commissionAmount,
      status: month < 4 ? '已结算' : '待结算',
      createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
    })
  })
}

const commissionSettings = {
  defaultRate: 0.2,
  rateRules: [
    { level: '初级教练', rate: 0.15 },
    { level: '中级教练', rate: 0.2 },
    { level: '高级教练', rate: 0.25 }
  ]
}

Mock.mock(/\/api\/commission\/stats(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const month = url.searchParams.get('month') || ''
  const coachId = url.searchParams.get('coachId') || ''
  
  let filteredStats = [...commissionStats]
  
  if (month) {
    filteredStats = filteredStats.filter(s => s.month === month)
  }
  
  if (coachId) {
    filteredStats = filteredStats.filter(s => s.coachId === parseInt(coachId))
  }
  
  filteredStats.sort((a, b) => {
    if (a.month !== b.month) {
      return b.month.localeCompare(a.month)
    }
    return b.totalHours - a.totalHours
  })
  
  const summary = {
    totalCoaches: coaches.length,
    totalHours: filteredStats.reduce((sum, s) => sum + s.totalHours, 0),
    totalRevenue: filteredStats.reduce((sum, s) => sum + s.totalRevenue, 0),
    totalCommission: filteredStats.reduce((sum, s) => sum + s.commissionAmount, 0)
  }
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filteredStats,
      summary,
      total: filteredStats.length
    }
  }
})

Mock.mock(/\/api\/commission\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const month = url.searchParams.get('month') || ''
  const coachId = url.searchParams.get('coachId') || ''
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  
  let filteredStats = [...commissionStats]
  
  if (month) {
    filteredStats = filteredStats.filter(s => s.month === month)
  }
  
  if (coachId) {
    filteredStats = filteredStats.filter(s => s.coachId === parseInt(coachId))
  }
  
  filteredStats.sort((a, b) => {
    if (a.month !== b.month) {
      return b.month.localeCompare(a.month)
    }
    return b.totalHours - a.totalHours
  })
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredStats.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredStats.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/commission\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const stat = commissionStats.find(s => s.id === id)
  
  if (stat) {
    const coach = coaches.find(c => c.id === stat.coachId)
    
    const details = {
      ...stat,
      coachLevel: coach?.level,
      pricePerHour: coach?.pricePerHour,
      rateRules: commissionSettings.rateRules,
      hourlyCommission: Math.round(coach?.pricePerHour * coach?.commissionRate * 100) / 100
    }
    
    return {
      code: 200,
      message: '获取成功',
      data: details
    }
  }
  
  return {
    code: 400,
    message: '提成记录不存在',
    data: null
  }
})

Mock.mock('/api/commission/settings', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: {
      ...commissionSettings,
      coaches: coaches.map(c => ({
        id: c.id,
        name: c.name,
        level: c.level,
        pricePerHour: c.pricePerHour,
        commissionRate: c.commissionRate
      }))
    }
  }
})

Mock.mock('/api/commission/settings', 'put', (options) => {
  const data = JSON.parse(options.body)
  
  if (data.rateRules) {
    commissionSettings.rateRules = data.rateRules
  }
  
  if (data.coachRates) {
    data.coachRates.forEach(item => {
      const coach = coaches.find(c => c.id === (item.coachId || item.id))
      if (coach) {
        coach.commissionRate = item.rate
      }
    })
  }
  
  return {
    code: 200,
    message: '保存成功',
    data: null
  }
})

Mock.mock(/\/api\/commission\/export(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const month = url.searchParams.get('month') || ''
  const coachId = url.searchParams.get('coachId') || ''
  
  let filteredStats = [...commissionStats]
  
  if (month) {
    filteredStats = filteredStats.filter(s => s.month === month)
  }
  
  if (coachId) {
    filteredStats = filteredStats.filter(s => s.coachId === parseInt(coachId))
  }
  
  const exportData = filteredStats.map(s => ({
    '月份': s.month,
    '教练编号': s.coachNo,
    '教练姓名': s.coachName,
    '教练等级': s.level,
    '陪练总时长(小时)': s.totalHours,
    '单价(元/小时)': Math.round(s.totalRevenue / s.totalHours),
    '总收入(元)': s.totalRevenue,
    '提成比例': (s.commissionRate * 100) + '%',
    '提成金额(元)': s.commissionAmount,
    '状态': s.status
  }))
  
  return {
    code: 200,
    message: '导出成功',
    data: exportData
  }
})
