import Mock from 'mockjs'

const coaches = [
  {
    id: 1,
    coachNo: 'COACH001',
    name: '王教练',
    gender: '男',
    phone: '13800138010',
    avatar: '',
    level: '高级教练',
    pricePerHour: 150,
    speciality: '中式八球,斯诺克',
    description: '10年教学经验，国家一级运动员',
    status: '在职',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    coachNo: 'COACH002',
    name: '李教练',
    gender: '女',
    phone: '13800138011',
    avatar: '',
    level: '中级教练',
    pricePerHour: 100,
    speciality: '中式八球',
    description: '5年教学经验，耐心细致',
    status: '在职',
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 3,
    coachNo: 'COACH003',
    name: '张教练',
    gender: '男',
    phone: '13800138012',
    avatar: '',
    level: '高级教练',
    pricePerHour: 180,
    speciality: '斯诺克,九球',
    description: '15年教学经验，曾获省级比赛冠军',
    status: '在职',
    createTime: '2024-02-01 14:00:00'
  }
]

const schedules = []

for (let i = 0; i < 30; i++) {
  const coach = coaches[Math.floor(Math.random() * coaches.length)]
  const date = new Date()
  date.setDate(date.getDate() + Math.floor(Math.random() * 14))
  
  schedules.push({
    id: i + 1,
    coachId: coach.id,
    coachName: coach.name,
    date: date.toISOString().split('T')[0],
    startTime: `${String(Math.floor(Math.random() * 12) + 8).padStart(2, '0')}:00`,
    endTime: `${String(Math.floor(Math.random() * 6) + 14).padStart(2, '0')}:00`,
    status: ['空闲', '已预约'][Math.floor(Math.random() * 2)],
    remark: '',
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

const appointments = []

for (let i = 1; i <= 20; i++) {
  const coach = coaches[Math.floor(Math.random() * coaches.length)]
  const schedule = schedules[Math.floor(Math.random() * schedules.length)]
  
  appointments.push({
    id: i,
    appointmentNo: `APT${String(20240400 + i).padStart(10, '0')}`,
    coachId: coach.id,
    coachName: coach.name,
    scheduleId: schedule.id,
    memberId: Math.floor(Math.random() * 20) + 1,
    memberName: Mock.Random.cname(),
    memberPhone: `1${Math.floor(Math.random() * 9) + 3}${String(Math.floor(Math.random() * 1000000000)).padStart(9, '0')}`,
    date: schedule.date,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    hours: 2,
    price: coach.pricePerHour * 2,
    status: ['待确认', '已确认', '已完成', '已取消'][Math.floor(Math.random() * 4)],
    remark: '',
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock(/\/api\/coach\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status') || ''
  
  let filteredCoaches = [...coaches]
  
  if (keyword) {
    filteredCoaches = filteredCoaches.filter(c => 
      c.name.includes(keyword) || 
      c.coachNo.includes(keyword) ||
      c.phone.includes(keyword)
    )
  }
  
  if (status) {
    filteredCoaches = filteredCoaches.filter(c => c.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredCoaches.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredCoaches.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/coach\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const coach = coaches.find(c => c.id === id)
  
  if (coach) {
    return {
      code: 200,
      message: '获取成功',
      data: coach
    }
  }
  
  return {
    code: 400,
    message: '教练不存在',
    data: null
  }
})

Mock.mock('/api/coach', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newCoach = {
    id: coaches.length + 1,
    coachNo: `COACH${String(coaches.length + 1).padStart(3, '0')}`,
    ...data,
    status: '在职',
    createTime: new Date().toLocaleString()
  }
  coaches.push(newCoach)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/coach', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = coaches.findIndex(c => c.id === data.id)
  
  if (index !== -1) {
    coaches[index] = { ...coaches[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '教练不存在',
    data: null
  }
})

Mock.mock(/\/api\/coach\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = coaches.findIndex(c => c.id === id)
  
  if (index !== -1) {
    coaches.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '教练不存在',
    data: null
  }
})

Mock.mock(/\/api\/coach\/schedule\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const coachId = url.searchParams.get('coachId') || ''
  const date = url.searchParams.get('date') || ''
  
  let filteredSchedules = [...schedules]
  
  if (coachId) {
    filteredSchedules = filteredSchedules.filter(s => s.coachId === parseInt(coachId))
  }
  
  if (date) {
    filteredSchedules = filteredSchedules.filter(s => s.date === date)
  }
  
  filteredSchedules.sort((a, b) => new Date(a.date) - new Date(b.date))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredSchedules.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredSchedules.length,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/coach/schedule', 'post', (options) => {
  const data = JSON.parse(options.body)
  const coach = coaches.find(c => c.id === data.coachId)
  
  const newSchedule = {
    id: schedules.length + 1,
    coachName: coach?.name || '',
    status: '空闲',
    ...data,
    createTime: new Date().toLocaleString()
  }
  schedules.push(newSchedule)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/coach/schedule', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = schedules.findIndex(s => s.id === data.id)
  
  if (index !== -1) {
    schedules[index] = { ...schedules[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '排班不存在',
    data: null
  }
})

Mock.mock(/\/api\/coach\/schedule\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = schedules.findIndex(s => s.id === id)
  
  if (index !== -1) {
    schedules.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '排班不存在',
    data: null
  }
})

Mock.mock(/\/api\/coach\/appointment\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const coachId = url.searchParams.get('coachId') || ''
  const status = url.searchParams.get('status') || ''
  const memberName = url.searchParams.get('memberName') || ''
  
  let filteredAppointments = [...appointments]
  
  if (coachId) {
    filteredAppointments = filteredAppointments.filter(a => a.coachId === parseInt(coachId))
  }
  
  if (status) {
    filteredAppointments = filteredAppointments.filter(a => a.status === status)
  }
  
  if (memberName) {
    filteredAppointments = filteredAppointments.filter(a => a.memberName.includes(memberName))
  }
  
  filteredAppointments.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredAppointments.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredAppointments.length,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/coach/appointment', 'post', (options) => {
  const data = JSON.parse(options.body)
  const coach = coaches.find(c => c.id === data.coachId)
  const schedule = schedules.find(s => s.id === data.scheduleId)
  
  const newAppointment = {
    id: appointments.length + 1,
    appointmentNo: `APT${String(20240400 + appointments.length + 1).padStart(10, '0')}`,
    coachName: coach?.name || '',
    date: schedule?.date || data.date,
    startTime: schedule?.startTime || data.startTime,
    endTime: schedule?.endTime || data.endTime,
    status: '待确认',
    ...data,
    createTime: new Date().toLocaleString()
  }
  appointments.unshift(newAppointment)
  
  if (schedule) {
    const scheduleIndex = schedules.findIndex(s => s.id === schedule.id)
    if (scheduleIndex !== -1) {
      schedules[scheduleIndex].status = '已预约'
    }
  }
  
  return {
    code: 200,
    message: '预约成功',
    data: null
  }
})

Mock.mock(/\/api\/coach\/appointment\/cancel\/\d+/, 'post', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = appointments.findIndex(a => a.id === id)
  
  if (index !== -1 && appointments[index].status !== '已完成' && appointments[index].status !== '已取消') {
    appointments[index].status = '已取消'
    
    const scheduleIndex = schedules.findIndex(s => s.id === appointments[index].scheduleId)
    if (scheduleIndex !== -1) {
      schedules[scheduleIndex].status = '空闲'
    }
    
    return {
      code: 200,
      message: '取消成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '预约不存在或不可取消',
    data: null
  }
})
