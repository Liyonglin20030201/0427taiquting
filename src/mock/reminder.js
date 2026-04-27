import Mock from 'mockjs'

const reminders = []
const reminderSettings = {
  enableBrowserNotification: true,
  enableSMSNotification: false,
  advanceMinutes: 15,
  tableEndingReminder: true,
  bookingStartReminder: true
}

for (let i = 1; i <= 10; i++) {
  reminders.push({
    id: i,
    type: ['table_ending', 'booking_ending'][Math.floor(Math.random() * 2)],
    title: i % 2 === 0 ? '桌台即将结束' : '预订即将开始',
    message: i % 2 === 0 ? `桌台 A${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')} 即将结束，请提醒顾客` : `预订 APT${20240400 + i} 即将开始`,
    relatedId: Math.floor(Math.random() * 20) + 1,
    status: ['unread', 'read'][Math.floor(Math.random() * 2)],
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock(/\/api\/reminder\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const status = url.searchParams.get('status') || ''
  
  let filteredReminders = [...reminders]
  
  if (status) {
    filteredReminders = filteredReminders.filter(r => r.status === status)
  }
  
  filteredReminders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filteredReminders,
      total: filteredReminders.length
    }
  }
})

Mock.mock(/\/api\/reminder\/read\/\d+/, 'post', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = reminders.findIndex(r => r.id === id)
  
  if (index !== -1) {
    reminders[index].status = 'read'
    return {
      code: 200,
      message: '已标记为已读',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '提醒不存在',
    data: null
  }
})

Mock.mock('/api/reminder/sms', 'post', (options) => {
  const data = JSON.parse(options.body)
  
  console.log('发送短信:', data)
  
  return {
    code: 200,
    message: '短信发送成功',
    data: {
      messageId: 'SMS' + Date.now()
    }
  }
})

Mock.mock('/api/reminder/settings', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: reminderSettings
  }
})

Mock.mock('/api/reminder/settings', 'put', (options) => {
  const data = JSON.parse(options.body)
  
  Object.assign(reminderSettings, data)
  
  return {
    code: 200,
    message: '保存成功',
    data: null
  }
})
