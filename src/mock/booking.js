import Mock from 'mockjs'

const bookings = []

for (let i = 1; i <= 15; i++) {
  bookings.push({
    id: i,
    bookingNo: `BK${String(20240400 + i).padStart(10, '0')}`,
    tableId: Math.floor(Math.random() * 20) + 1,
    tableName: `A${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}`,
    customerName: Mock.Random.cname(),
    customerPhone: `1${Math.floor(Math.random() * 9) + 3}${String(Math.floor(Math.random() * 1000000000)).padStart(9, '0')}`,
    memberId: Math.random() > 0.5 ? Math.floor(Math.random() * 10) + 1 : null,
    memberName: Math.random() > 0.5 ? Mock.Random.cname() : null,
    bookingDate: Mock.Random.date('yyyy-MM-dd'),
    startTime: `${String(Math.floor(Math.random() * 12) + 8).padStart(2, '0')}:00`,
    endTime: `${String(Math.floor(Math.random() * 6) + 14).padStart(2, '0')}:00`,
    status: ['待确认', '已确认', '已完成', '已取消'][Math.floor(Math.random() * 4)],
    deposit: Math.floor(Math.random() * 100) + 50,
    remark: Mock.Random.csentence(5, 20),
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock(/\/api\/booking\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const status = url.searchParams.get('status') || ''
  const customerName = url.searchParams.get('customerName') || ''
  const bookingDate = url.searchParams.get('bookingDate') || ''
  
  let filteredBookings = [...bookings]
  
  if (status) {
    filteredBookings = filteredBookings.filter(b => b.status === status)
  }
  
  if (customerName) {
    filteredBookings = filteredBookings.filter(b => 
      b.customerName.includes(customerName) || 
      (b.memberName && b.memberName.includes(customerName))
    )
  }
  
  if (bookingDate) {
    filteredBookings = filteredBookings.filter(b => b.bookingDate === bookingDate)
  }
  
  filteredBookings.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredBookings.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredBookings.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/booking\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const booking = bookings.find(b => b.id === id)
  
  if (booking) {
    return {
      code: 200,
      message: '获取成功',
      data: booking
    }
  }
  
  return {
    code: 400,
    message: '预订不存在',
    data: null
  }
})

Mock.mock('/api/booking', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newBooking = {
    id: bookings.length + 1,
    bookingNo: `BK${String(20240400 + bookings.length + 1).padStart(10, '0')}`,
    ...data,
    status: '待确认',
    createTime: new Date().toLocaleString()
  }
  bookings.unshift(newBooking)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/booking', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = bookings.findIndex(b => b.id === data.id)
  
  if (index !== -1) {
    bookings[index] = { ...bookings[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '预订不存在',
    data: null
  }
})

Mock.mock(/\/api\/booking\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = bookings.findIndex(b => b.id === id)
  
  if (index !== -1) {
    bookings.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '预订不存在',
    data: null
  }
})

Mock.mock(/\/api\/booking\/cancel\/\d+/, 'post', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = bookings.findIndex(b => b.id === id)
  
  if (index !== -1 && bookings[index].status !== '已完成' && bookings[index].status !== '已取消') {
    bookings[index].status = '已取消'
    return {
      code: 200,
      message: '取消成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '预订不存在或不可取消',
    data: null
  }
})

Mock.mock(/\/api\/booking\/checkin\/\d+/, 'post', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = bookings.findIndex(b => b.id === id)
  
  if (index !== -1 && bookings[index].status === '已确认') {
    bookings[index].status = '已完成'
    return {
      code: 200,
      message: '签到成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '预订不存在或不可签到',
    data: null
  }
})
