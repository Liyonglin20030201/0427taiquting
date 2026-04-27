import Mock from 'mockjs'

const memberLevels = [
  { id: 1, name: '普通会员', discount: 0.95, minAmount: 0, description: '基础会员等级' },
  { id: 2, name: '银卡会员', discount: 0.9, minAmount: 500, description: '充值满500元升级' },
  { id: 3, name: '金卡会员', discount: 0.85, minAmount: 2000, description: '充值满2000元升级' },
  { id: 4, name: '钻石会员', discount: 0.8, minAmount: 5000, description: '充值满5000元升级' }
]

const members = []

for (let i = 1; i <= 20; i++) {
  const levelId = Math.floor(Math.random() * 4) + 1
  const level = memberLevels.find(l => l.id === levelId)
  members.push({
    id: i,
    memberNo: `VIP${String(2024000 + i).padStart(8, '0')}`,
    name: Mock.Random.cname(),
    phone: `1${Math.floor(Math.random() * 9) + 3}${String(Math.floor(Math.random() * 1000000000)).padStart(9, '0')}`,
    gender: Math.random() > 0.5 ? '男' : '女',
    levelId,
    levelName: level.name,
    discount: level.discount,
    balance: Math.floor(Math.random() * 5000) + 100,
    totalRecharge: Math.floor(Math.random() * 10000) + 500,
    totalConsume: Math.floor(Math.random() * 5000) + 100,
    status: Math.random() > 0.1 ? '正常' : '冻结',
    birthday: Mock.Random.date('yyyy-MM-dd'),
    address: Mock.Random.city(true),
    remark: '',
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

const memberRecords = []

for (let i = 1; i <= 50; i++) {
  const type = ['充值', '消费', '退款'][Math.floor(Math.random() * 3)]
  memberRecords.push({
    id: i,
    memberId: Math.floor(Math.random() * 20) + 1,
    memberName: Mock.Random.cname(),
    type,
    amount: Math.floor(Math.random() * 500) + 50,
    balanceBefore: Math.floor(Math.random() * 5000),
    balanceAfter: Math.floor(Math.random() * 5000),
    orderNo: type === '充值' ? `RC${String(Date.now() + i)}` : `CX${String(Date.now() + i)}`,
    remark: type === '消费' ? '桌台消费' : type === '充值' ? '会员卡充值' : '退款',
    operator: Mock.Random.cname(),
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock('/api/member/level/list', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: memberLevels
  }
})

Mock.mock(/\/api\/member\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword') || ''
  const levelId = url.searchParams.get('levelId') || ''
  const status = url.searchParams.get('status') || ''
  
  let filteredMembers = [...members]
  
  if (keyword) {
    filteredMembers = filteredMembers.filter(m => 
      m.name.includes(keyword) || 
      m.phone.includes(keyword) ||
      m.memberNo.includes(keyword)
    )
  }
  
  if (levelId) {
    filteredMembers = filteredMembers.filter(m => m.levelId === parseInt(levelId))
  }
  
  if (status) {
    filteredMembers = filteredMembers.filter(m => m.status === status)
  }
  
  filteredMembers.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredMembers.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredMembers.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/member\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const member = members.find(m => m.id === id)
  
  if (member) {
    return {
      code: 200,
      message: '获取成功',
      data: member
    }
  }
  
  return {
    code: 400,
    message: '会员不存在',
    data: null
  }
})

Mock.mock('/api/member', 'post', (options) => {
  const data = JSON.parse(options.body)
  const level = memberLevels.find(l => l.id === data.levelId) || memberLevels[0]
  
  const newMember = {
    id: members.length + 1,
    memberNo: `VIP${String(2024000 + members.length + 1).padStart(8, '0')}`,
    ...data,
    levelName: level.name,
    discount: level.discount,
    balance: 0,
    totalRecharge: 0,
    totalConsume: 0,
    status: '正常',
    createTime: new Date().toLocaleString()
  }
  members.unshift(newMember)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/member', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = members.findIndex(m => m.id === data.id)
  
  if (index !== -1) {
    if (data.levelId) {
      const level = memberLevels.find(l => l.id === data.levelId)
      if (level) {
        data.levelName = level.name
        data.discount = level.discount
      }
    }
    members[index] = { ...members[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '会员不存在',
    data: null
  }
})

Mock.mock(/\/api\/member\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = members.findIndex(m => m.id === id)
  
  if (index !== -1) {
    members.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '会员不存在',
    data: null
  }
})

Mock.mock('/api/member/recharge', 'post', (options) => {
  const { memberId, amount } = JSON.parse(options.body)
  const index = members.findIndex(m => m.id === memberId)
  
  if (index !== -1) {
    const balanceBefore = members[index].balance
    members[index].balance += amount
    members[index].totalRecharge += amount
    
    const record = {
      id: memberRecords.length + 1,
      memberId,
      memberName: members[index].name,
      type: '充值',
      amount,
      balanceBefore,
      balanceAfter: members[index].balance,
      orderNo: `RC${Date.now()}`,
      remark: '会员卡充值',
      operator: '管理员',
      createTime: new Date().toLocaleString()
    }
    memberRecords.unshift(record)
    
    return {
      code: 200,
      message: '充值成功',
      data: {
        balance: members[index].balance
      }
    }
  }
  
  return {
    code: 400,
    message: '会员不存在',
    data: null
  }
})

Mock.mock(/\/api\/member\/records\/\d+(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const memberId = parseInt(options.url.split('/').pop().split('?')[0])
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const type = url.searchParams.get('type') || ''
  
  let filteredRecords = memberRecords.filter(r => r.memberId === memberId)
  
  if (type) {
    filteredRecords = filteredRecords.filter(r => r.type === type)
  }
  
  filteredRecords.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredRecords.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredRecords.length,
      page,
      pageSize
    }
  }
})
