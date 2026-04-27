import Mock from 'mockjs'

const users = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    realName: '管理员',
    role: 'admin',
    phone: '13800138000',
    avatar: '',
    permissions: ['*'],
    status: 1,
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'manager',
    password: '123456',
    realName: '张经理',
    role: 'manager',
    phone: '13800138001',
    avatar: '',
    permissions: ['table:*', 'booking:*', 'member:*', 'goods:*'],
    status: 1,
    createTime: '2024-01-02 10:00:00'
  },
  {
    id: 3,
    username: 'staff',
    password: '123456',
    realName: '李员工',
    role: 'staff',
    phone: '13800138002',
    avatar: '',
    permissions: ['table:view', 'table:open', 'table:close', 'booking:view', 'goods:view'],
    status: 1,
    createTime: '2024-01-03 14:00:00'
  }
]

Mock.mock('/api/user/login', 'post', (options) => {
  const { username, password } = JSON.parse(options.body)
  const user = users.find(u => u.username === username && u.password === password)
  
  if (user) {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock-token-' + user.id
      }
    }
  } else {
    return {
      code: 401,
      message: '用户名或密码错误',
      data: null
    }
  }
})

Mock.mock('/api/user/info', 'get', () => {
  const token = localStorage.getItem('token')
  if (!token) {
    return {
      code: 401,
      message: '未登录',
      data: null
    }
  }
  
  const userId = parseInt(token.split('-')[2])
  const user = users.find(u => u.id === userId)
  
  if (user) {
    const { password, ...userInfo } = user
    return {
      code: 200,
      message: '获取成功',
      data: userInfo
    }
  }
  
  return {
    code: 401,
    message: '用户不存在',
    data: null
  }
})

Mock.mock('/api/user/logout', 'post', () => {
  return {
    code: 200,
    message: '退出成功',
    data: null
  }
})

Mock.mock(/\/api\/user\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword') || ''
  
  let filteredUsers = users.map(u => {
    const { password, ...userInfo } = u
    return userInfo
  })
  
  if (keyword) {
    filteredUsers = filteredUsers.filter(u => 
      u.username.includes(keyword) || 
      u.realName.includes(keyword) ||
      u.phone.includes(keyword)
    )
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredUsers.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredUsers.length,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/user', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newUser = {
    id: users.length + 1,
    ...data,
    status: 1,
    createTime: new Date().toLocaleString()
  }
  users.push(newUser)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/user', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = users.findIndex(u => u.id === data.id)
  
  if (index !== -1) {
    users[index] = { ...users[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '用户不存在',
    data: null
  }
})

Mock.mock(/\/api\/user\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = users.findIndex(u => u.id === id)
  
  if (index !== -1) {
    users.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '用户不存在',
    data: null
  }
})
