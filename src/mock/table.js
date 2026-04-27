import Mock from 'mockjs'

const tables = []
const tableTypes = ['中式八球', '斯诺克', '九球']
const statuses = ['空闲', '使用中', '预订', '维护', '清洁', '待清洁']
const statusColors = {
  '空闲': '#67c23a',
  '使用中': '#409eff',
  '预订': '#e6a23c',
  '维护': '#909399',
  '清洁': '#409eff',
  '待清洁': '#f56c6c'
}

for (let i = 1; i <= 20; i++) {
  const status = statuses[Math.floor(Math.random() * statuses.length)]
  const startTime = status === '使用中' ? new Date() : null
  if (startTime) {
    startTime.setHours(startTime.getHours() - Math.floor(Math.random() * 4) - 1)
  }
  
  tables.push({
    id: i,
    name: `A${String(i).padStart(2, '0')}`,
    type: tableTypes[Math.floor(Math.random() * tableTypes.length)],
    status,
    pricePerHour: Math.floor(Math.random() * 50) + 30,
    memberPricePerHour: Math.floor(Math.random() * 40) + 25,
    location: '一楼大厅',
    startTime: startTime ? startTime.toLocaleString() : null,
    memberId: null,
    memberName: '',
    customerType: status === '使用中' ? (Math.random() > 0.5 ? '会员' : '散客') : null,
    description: '',
    createTime: '2024-01-01 00:00:00'
  })
}

Mock.mock('/api/table/status', 'get', () => {
  const statusCount = {
    '空闲': 0,
    '使用中': 0,
    '预订': 0,
    '维护': 0,
    '清洁': 0,
    '待清洁': 0
  }
  
  tables.forEach(t => {
    statusCount[t.status]++
  })
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: tables,
      statusCount,
      statusColors
    }
  }
})

Mock.mock(/\/api\/table\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const status = url.searchParams.get('status') || ''
  const type = url.searchParams.get('type') || ''
  
  let filteredTables = [...tables]
  
  if (status) {
    filteredTables = filteredTables.filter(t => t.status === status)
  }
  
  if (type) {
    filteredTables = filteredTables.filter(t => t.type === type)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredTables.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredTables.length,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/table', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newTable = {
    id: tables.length + 1,
    ...data,
    status: '空闲',
    createTime: new Date().toLocaleString()
  }
  tables.push(newTable)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/table', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = tables.findIndex(t => t.id === data.id)
  
  if (index !== -1) {
    tables[index] = { ...tables[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '桌台不存在',
    data: null
  }
})

Mock.mock(/\/api\/table\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = tables.findIndex(t => t.id === id)
  
  if (index !== -1) {
    tables.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '桌台不存在',
    data: null
  }
})

Mock.mock('/api/table/open', 'post', (options) => {
  const { tableId, memberId, customerType } = JSON.parse(options.body)
  const table = tables.find(t => t.id === tableId)
  
  if (table && table.status === '空闲') {
    table.status = '使用中'
    table.startTime = new Date().toLocaleString()
    table.memberId = memberId
    table.customerType = customerType || (memberId ? '会员' : '散客')
    
    const pricePerHour = table.customerType === '会员' ? table.memberPricePerHour : table.pricePerHour
    
    return {
      code: 200,
      message: '开台成功',
      data: {
        tableId,
        startTime: table.startTime,
        customerType: table.customerType,
        pricePerHour
      }
    }
  }
  
  if (table && table.status === '待清洁') {
    return {
      code: 400,
      message: '桌台待清洁，禁止开台',
      data: null
    }
  }
  
  return {
    code: 400,
    message: table ? '桌台不可用' : '桌台不存在',
    data: null
  }
})

Mock.mock('/api/table/close', 'post', (options) => {
  const { tableId } = JSON.parse(options.body)
  const table = tables.find(t => t.id === tableId)
  
  if (table && table.status === '使用中') {
    table.status = '待清洁'
    table.endTime = new Date().toLocaleString()
    
    const startTime = new Date(table.startTime)
    const endTime = new Date(table.endTime)
    const hours = Math.ceil((endTime - startTime) / (1000 * 60 * 60))
    
    const isMember = table.customerType === '会员'
    const originalPrice = table.pricePerHour
    const memberPrice = table.memberPricePerHour
    const pricePerHour = isMember ? memberPrice : originalPrice
    const discountAmount = isMember ? hours * (originalPrice - memberPrice) : 0
    const amount = hours * pricePerHour
    
    return {
      code: 200,
      message: '结账成功，桌台已转为待清洁状态',
      data: {
        tableId,
        tableName: table.name,
        startTime: table.startTime,
        endTime: table.endTime,
        hours,
        customerType: table.customerType,
        originalPrice,
        memberPrice,
        discountAmount,
        amount
      }
    }
  }
  
  return {
    code: 400,
    message: table ? '桌台未在使用中' : '桌台不存在',
    data: null
  }
})

Mock.mock('/api/table/extend', 'post', (options) => {
  const { tableId, hours } = JSON.parse(options.body)
  const table = tables.find(t => t.id === tableId)
  
  if (table && table.status === '使用中') {
    const extendHours = hours || 1
    
    return {
      code: 200,
      message: `续钟${extendHours}小时成功`,
      data: {
        tableId,
        extendHours,
        currentTime: new Date().toLocaleString()
      }
    }
  }
  
  return {
    code: 400,
    message: table ? '桌台未在使用中' : '桌台不存在',
    data: null
  }
})

Mock.mock('/api/table/clean', 'post', (options) => {
  const { tableId, cleanerId, cleanerName } = JSON.parse(options.body)
  const table = tables.find(t => t.id === tableId)
  
  if (table && table.status === '待清洁') {
    table.status = '清洁'
    table.cleanerId = cleanerId
    table.cleanerName = cleanerName
    table.cleanStartTime = new Date().toLocaleString()
    
    return {
      code: 200,
      message: '开始清洁',
      data: {
        tableId,
        tableName: table.name,
        cleanerName,
        cleanStartTime: table.cleanStartTime
      }
    }
  }
  
  return {
    code: 400,
    message: table ? '桌台状态不正确' : '桌台不存在',
    data: null
  }
})

Mock.mock(/\/api\/table\/clean\/confirm\/\d+/, 'post', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const table = tables.find(t => t.id === id)
  
  if (table && (table.status === '待清洁' || table.status === '清洁')) {
    table.status = '空闲'
    table.cleanEndTime = new Date().toLocaleString()
    
    return {
      code: 200,
      message: '清洁完成，桌台已空闲',
      data: {
        tableId: table.id,
        tableName: table.name,
        cleanEndTime: table.cleanEndTime
      }
    }
  }
  
  return {
    code: 400,
    message: table ? '桌台状态不正确' : '桌台不存在',
    data: null
  }
})

Mock.mock(/\/api\/table\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const table = tables.find(t => t.id === id)
  
  if (table) {
    let elapsedMinutes = 0
    let pricePerHour = table.pricePerHour
    let currentAmount = 0
    
    if (table.status === '使用中' && table.startTime) {
      const startTime = new Date(table.startTime)
      const now = new Date()
      const elapsedMs = now - startTime
      elapsedMinutes = Math.floor(elapsedMs / (1000 * 60))
      
      pricePerHour = table.customerType === '会员' ? table.memberPricePerHour : table.pricePerHour
      const hours = Math.ceil(elapsedMinutes / 60)
      currentAmount = hours * pricePerHour
    }
    
    return {
      code: 200,
      message: '获取成功',
      data: {
        ...table,
        elapsedMinutes,
        pricePerHour,
        currentAmount,
        originalPrice: table.pricePerHour,
        memberPrice: table.memberPricePerHour
      }
    }
  }
  
  return {
    code: 400,
    message: '桌台不存在',
    data: null
  }
})

Mock.mock('/api/table/change', 'post', (options) => {
  const { fromTableId, toTableId } = JSON.parse(options.body)
  const fromTable = tables.find(t => t.id === fromTableId)
  const toTable = tables.find(t => t.id === toTableId)
  
  if (fromTable && toTable && fromTable.status === '使用中' && toTable.status === '空闲') {
    const temp = fromTable.status
    fromTable.status = toTable.status
    toTable.status = temp
    toTable.startTime = fromTable.startTime
    toTable.memberId = fromTable.memberId
    
    fromTable.startTime = undefined
    fromTable.memberId = undefined
    
    return {
      code: 200,
      message: '换台成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '换台失败，请检查桌台状态',
    data: null
  }
})
