import Mock from 'mockjs'

const tables = []
const tableTypes = ['中式八球', '斯诺克', '九球']
const statuses = ['空闲', '使用中', '预订', '维护', '清洁']
const statusColors = {
  '空闲': '#67c23a',
  '使用中': '#409eff',
  '预订': '#e6a23c',
  '维护': '#909399',
  '清洁': '#f56c6c'
}

for (let i = 1; i <= 20; i++) {
  tables.push({
    id: i,
    name: `A${String(i).padStart(2, '0')}`,
    type: tableTypes[Math.floor(Math.random() * tableTypes.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    pricePerHour: Math.floor(Math.random() * 50) + 30,
    location: '一楼大厅',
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
    '清洁': 0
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
  const { tableId, memberId } = JSON.parse(options.body)
  const table = tables.find(t => t.id === tableId)
  
  if (table && table.status === '空闲') {
    table.status = '使用中'
    table.startTime = new Date().toLocaleString()
    table.memberId = memberId
    return {
      code: 200,
      message: '开台成功',
      data: {
        tableId,
        startTime: table.startTime
      }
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
    table.status = '空闲'
    table.endTime = new Date().toLocaleString()
    
    const startTime = new Date(table.startTime)
    const endTime = new Date(table.endTime)
    const hours = Math.ceil((endTime - startTime) / (1000 * 60 * 60))
    const amount = hours * table.pricePerHour
    
    return {
      code: 200,
      message: '结账成功',
      data: {
        tableId,
        startTime: table.startTime,
        endTime: table.endTime,
        hours,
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
