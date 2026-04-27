import Mock from 'mockjs'

const incomes = []

for (let i = 1; i <= 50; i++) {
  const type = ['桌台收入', '商品收入', '会员充值', '教练收入'][Math.floor(Math.random() * 4)]
  incomes.push({
    id: i,
    incomeNo: `INC${String(Date.now() + i).padStart(12, '0')}`,
    type,
    amount: Math.floor(Math.random() * 500) + 50,
    paymentMethod: ['微信支付', '支付宝', '现金', '会员卡'][Math.floor(Math.random() * 4)],
    relatedId: Math.floor(Math.random() * 100) + 1,
    relatedNo: `REL${String(Math.floor(Math.random() * 10000)).padStart(6, '0')}`,
    remark: '',
    operator: Mock.Random.cname(),
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

const expenses = []

for (let i = 1; i <= 30; i++) {
  const type = ['员工工资', '场地租金', '水电费', '采购支出', '维护费用', '其他支出'][Math.floor(Math.random() * 6)]
  expenses.push({
    id: i,
    expenseNo: `EXP${String(Date.now() + i).padStart(12, '0')}`,
    type,
    amount: Math.floor(Math.random() * 2000) + 100,
    remark: Mock.Random.csentence(5, 20),
    operator: Mock.Random.cname(),
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock(/\/api\/finance\/income\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const type = url.searchParams.get('type') || ''
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  
  let filteredIncomes = [...incomes]
  
  if (type) {
    filteredIncomes = filteredIncomes.filter(i => i.type === type)
  }
  
  if (startDate && endDate) {
    filteredIncomes = filteredIncomes.filter(i => 
      new Date(i.createTime) >= new Date(startDate) && 
      new Date(i.createTime) <= new Date(endDate + ' 23:59:59')
    )
  }
  
  filteredIncomes.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredIncomes.slice(start, end)
  
  const totalAmount = filteredIncomes.reduce((sum, item) => sum + item.amount, 0)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredIncomes.length,
      totalAmount,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/finance\/expense\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const type = url.searchParams.get('type') || ''
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  
  let filteredExpenses = [...expenses]
  
  if (type) {
    filteredExpenses = filteredExpenses.filter(e => e.type === type)
  }
  
  if (startDate && endDate) {
    filteredExpenses = filteredExpenses.filter(e => 
      new Date(e.createTime) >= new Date(startDate) && 
      new Date(e.createTime) <= new Date(endDate + ' 23:59:59')
    )
  }
  
  filteredExpenses.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredExpenses.slice(start, end)
  
  const totalAmount = filteredExpenses.reduce((sum, item) => sum + item.amount, 0)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredExpenses.length,
      totalAmount,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/finance/expense', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newExpense = {
    id: expenses.length + 1,
    expenseNo: `EXP${String(Date.now()).padStart(12, '0')}`,
    ...data,
    createTime: new Date().toLocaleString()
  }
  expenses.unshift(newExpense)
  
  return {
    code: 200,
    message: '添加成功',
    data: null
  }
})

Mock.mock('/api/finance/statistics', 'get', (options) => {
  const today = new Date()
  const thisMonth = today.getMonth()
  const thisYear = today.getFullYear()
  
  const todayIncomes = incomes.filter(i => {
    const date = new Date(i.createTime)
    return date.toDateString() === today.toDateString()
  })
  
  const monthIncomes = incomes.filter(i => {
    const date = new Date(i.createTime)
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear
  })
  
  const monthExpenses = expenses.filter(e => {
    const date = new Date(e.createTime)
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear
  })
  
  const todayIncome = todayIncomes.reduce((sum, item) => sum + item.amount, 0)
  const monthIncome = monthIncomes.reduce((sum, item) => sum + item.amount, 0)
  const monthExpense = monthExpenses.reduce((sum, item) => sum + item.amount, 0)
  
  const incomeByType = {}
  incomes.forEach(i => {
    incomeByType[i.type] = (incomeByType[i.type] || 0) + i.amount
  })
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      todayIncome,
      todayOrderCount: todayIncomes.length,
      monthIncome,
      monthExpense,
      monthProfit: monthIncome - monthExpense,
      incomeByType
    }
  }
})

Mock.mock('/api/finance/chart/data', 'get', () => {
  const dates = []
  const incomeData = []
  const expenseData = []
  
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dates.push(date.toISOString().split('T')[0])
    incomeData.push(Math.floor(Math.random() * 3000) + 500)
    expenseData.push(Math.floor(Math.random() * 1000) + 100)
  }
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      dates,
      incomeData,
      expenseData
    }
  }
})

Mock.mock('/api/finance/report/daily', 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const date = url.searchParams.get('date') || new Date().toISOString().split('T')[0]
  
  const dayIncomes = incomes.filter(i => i.createTime.startsWith(date))
  const dayExpenses = expenses.filter(e => e.createTime.startsWith(date))
  
  const incomeAmount = dayIncomes.reduce((sum, item) => sum + item.amount, 0)
  const expenseAmount = dayExpenses.reduce((sum, item) => sum + item.amount, 0)
  
  const incomeByType = {}
  dayIncomes.forEach(i => {
    incomeByType[i.type] = (incomeByType[i.type] || 0) + i.amount
  })
  
  const expenseByType = {}
  dayExpenses.forEach(e => {
    expenseByType[e.type] = (expenseByType[e.type] || 0) + e.amount
  })
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      date,
      incomeAmount,
      expenseAmount,
      profit: incomeAmount - expenseAmount,
      incomeCount: dayIncomes.length,
      expenseCount: dayExpenses.length,
      incomeByType,
      expenseByType
    }
  }
})

Mock.mock('/api/finance/report/monthly', 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const year = parseInt(url.searchParams.get('year')) || new Date().getFullYear()
  const month = parseInt(url.searchParams.get('month')) || new Date().getMonth() + 1
  
  const monthStr = `${year}-${String(month).padStart(2, '0')}`
  
  const monthIncomes = incomes.filter(i => i.createTime.startsWith(monthStr))
  const monthExpenses = expenses.filter(e => e.createTime.startsWith(monthStr))
  
  const incomeAmount = monthIncomes.reduce((sum, item) => sum + item.amount, 0)
  const expenseAmount = monthExpenses.reduce((sum, item) => sum + item.amount, 0)
  
  const incomeByType = {}
  monthIncomes.forEach(i => {
    incomeByType[i.type] = (incomeByType[i.type] || 0) + i.amount
  })
  
  const expenseByType = {}
  monthExpenses.forEach(e => {
    expenseByType[e.type] = (expenseByType[e.type] || 0) + e.amount
  })
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      year,
      month,
      incomeAmount,
      expenseAmount,
      profit: incomeAmount - expenseAmount,
      incomeCount: monthIncomes.length,
      expenseCount: monthExpenses.length,
      incomeByType,
      expenseByType
    }
  }
})
