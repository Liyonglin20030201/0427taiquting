import Mock from 'mockjs'

const settings = [
  { id: 1, key: 'shopName', value: '精英台球俱乐部', description: '店铺名称' },
  { id: 2, key: 'shopPhone', value: '010-12345678', description: '联系电话' },
  { id: 3, key: 'shopAddress', value: '北京市朝阳区建国路88号', description: '店铺地址' },
  { id: 4, key: 'businessHours', value: '09:00-24:00', description: '营业时间' },
  { id: 5, key: 'defaultTablePrice', value: '38', description: '默认桌台单价(元/小时)' },
  { id: 6, key: 'minChargeTime', value: '30', description: '最低计费时长(分钟)' },
  { id: 7, key: 'autoCleanTime', value: '15', description: '自动清洁提醒(分钟)' }
]

const tablePrices = [
  { id: 1, name: '中式八球普通台', pricePerHour: 38, minHours: 1, description: '标准中式八球球台' },
  { id: 2, name: '中式八球VIP台', pricePerHour: 58, minHours: 1, description: 'VIP中式八球球台，环境更佳' },
  { id: 3, name: '斯诺克普通台', pricePerHour: 68, minHours: 2, description: '标准斯诺克球台' },
  { id: 4, name: '斯诺克VIP台', pricePerHour: 98, minHours: 2, description: 'VIP斯诺克球台' },
  { id: 5, name: '九球台', pricePerHour: 48, minHours: 1, description: '九球专用球台' }
]

const logs = []

const logTypes = ['登录', '登出', '开台', '结账', '换台', '商品销售', '会员充值', '会员消费', '新增用户', '修改设置', '系统操作']
const operators = ['管理员', '张经理', '李员工', '王教练']

for (let i = 1; i <= 100; i++) {
  logs.push({
    id: i,
    type: logTypes[Math.floor(Math.random() * logTypes.length)],
    operator: operators[Math.floor(Math.random() * operators.length)],
    ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
    module: ['用户管理', '桌台管理', '预订管理', '会员管理', '商品管理', '财务管理', '系统设置'][Math.floor(Math.random() * 7)],
    action: Mock.Random.csentence(5, 15),
    detail: Mock.Random.csentence(10, 30),
    status: ['成功', '失败'][Math.floor(Math.random() * 5) === 0 ? 1 : 0],
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock('/api/setting/list', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: settings
  }
})

Mock.mock('/api/setting', 'put', (options) => {
  const data = JSON.parse(options.body)
  
  if (Array.isArray(data)) {
    data.forEach(item => {
      const index = settings.findIndex(s => s.key === item.key)
      if (index !== -1) {
        settings[index].value = item.value
      }
    })
  } else if (data.key) {
    const index = settings.findIndex(s => s.key === data.key)
    if (index !== -1) {
      settings[index].value = data.value
    }
  }
  
  return {
    code: 200,
    message: '更新成功',
    data: null
  }
})

Mock.mock('/api/setting/table-price/list', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: tablePrices
  }
})

Mock.mock('/api/setting/table-price', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newPrice = {
    id: tablePrices.length + 1,
    ...data
  }
  tablePrices.push(newPrice)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/setting/table-price', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = tablePrices.findIndex(p => p.id === data.id)
  
  if (index !== -1) {
    tablePrices[index] = { ...tablePrices[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '价格配置不存在',
    data: null
  }
})

Mock.mock(/\/api\/setting\/table-price\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = tablePrices.findIndex(p => p.id === id)
  
  if (index !== -1) {
    tablePrices.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '价格配置不存在',
    data: null
  }
})

Mock.mock(/\/api\/log\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const type = url.searchParams.get('type') || ''
  const operator = url.searchParams.get('operator') || ''
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  
  let filteredLogs = [...logs]
  
  if (type) {
    filteredLogs = filteredLogs.filter(l => l.type === type)
  }
  
  if (operator) {
    filteredLogs = filteredLogs.filter(l => l.operator.includes(operator))
  }
  
  if (startDate && endDate) {
    filteredLogs = filteredLogs.filter(l => 
      new Date(l.createTime) >= new Date(startDate) && 
      new Date(l.createTime) <= new Date(endDate + ' 23:59:59')
    )
  }
  
  filteredLogs.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredLogs.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredLogs.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/log\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const log = logs.find(l => l.id === id)
  
  if (log) {
    return {
      code: 200,
      message: '获取成功',
      data: log
    }
  }
  
  return {
    code: 400,
    message: '日志不存在',
    data: null
  }
})

Mock.mock('/api/setting/system/info', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: {
      version: '1.0.0',
      nodeVersion: process.version || 'v18.0.0',
      platform: process.platform || 'win32',
      architecture: process.arch || 'x64',
      startTime: '2024-04-01 00:00:00',
      uptime: '7天 12小时 30分钟'
    }
  }
})

Mock.mock('/api/setting/database/backup', 'post', () => {
  return {
    code: 200,
    message: '备份成功',
    data: {
      backupFile: `backup_${Date.now()}.sql`,
      backupTime: new Date().toLocaleString()
    }
  }
})
