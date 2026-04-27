import { ref } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { getTableStatus } from '@/api/table'
import { getBookingList } from '@/api/booking'

const notificationPermission = ref(false)
const reminderList = ref([])
let checkInterval = null

const checkNotificationPermission = async () => {
  if (!('Notification' in window)) {
    ElMessage.warning('浏览器不支持通知功能')
    return false
  }
  
  if (Notification.permission === 'granted') {
    notificationPermission.value = true
    return true
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    notificationPermission.value = permission === 'granted'
    return notificationPermission.value
  }
  
  return false
}

const showBrowserNotification = (title, body) => {
  if (notificationPermission.value) {
    new Notification(title, {
      body,
      icon: '/favicon.ico'
    })
  }
}

const addReminder = (type, data) => {
  const existing = reminderList.value.find(r => r.id === data.id && r.type === type)
  if (existing) return
  
  const reminder = {
    id: data.id,
    type,
    ...data,
    createTime: new Date().getTime()
  }
  
  reminderList.value.push(reminder)
  
  let title = ''
  let message = ''
  
  if (type === 'table_ending') {
    title = '桌台即将结束'
    message = `桌台 ${data.tableName} 预计15分钟后结束，请提醒顾客是否续钟`
  } else if (type === 'booking_ending') {
    title = '预订即将开始'
    message = `预订 ${data.bookingNo} 预计15分钟后开始，请准备`
  }
  
  showBrowserNotification(title, message)
  
  ElNotification({
    title,
    message,
    type: 'warning',
    duration: 10000
  })
}

const removeReminder = (type, id) => {
  const index = reminderList.value.findIndex(r => r.type === type && r.id === id)
  if (index !== -1) {
    reminderList.value.splice(index, 1)
  }
}

const checkTableEnding = async () => {
  try {
    const res = await getTableStatus()
    const tables = res.data.list
    
    tables.forEach(table => {
      if (table.status === '使用中' && table.startTime) {
        const startTime = new Date(table.startTime)
        const now = new Date()
        const elapsedMs = now - startTime
        
        let elapsedHours = elapsedMs / (1000 * 60 * 60)
        if (table.expectedHours) {
          const remainingHours = table.expectedHours - elapsedHours
          if (remainingHours > 0 && remainingHours <= 0.25) {
            addReminder('table_ending', {
              id: table.id,
              tableName: table.name,
              tableType: table.type,
              remainingMinutes: Math.round(remainingHours * 60)
            })
          }
        } else {
          const totalMinutes = Math.floor(elapsedMs / (1000 * 60))
          const minutesPastHour = totalMinutes % 60
          if (minutesPastHour >= 45 && minutesPastHour < 60) {
            addReminder('table_ending', {
              id: table.id,
              tableName: table.name,
              tableType: table.type,
              remainingMinutes: 60 - minutesPastHour
            })
          }
        }
      }
    })
  } catch (error) {
    console.error('检查桌台结束时间失败:', error)
  }
}

const checkBookingEnding = async () => {
  try {
    const res = await getBookingList({ page: 1, pageSize: 100, status: '待确认' })
    const bookings = res.data.list || []
    
    bookings.forEach(booking => {
      if (booking.bookingDate && booking.startTime) {
        const bookingDateTime = new Date(`${booking.bookingDate} ${booking.startTime}`)
        const now = new Date()
        const diffMs = bookingDateTime - now
        
        if (diffMs > 0 && diffMs <= 15 * 60 * 1000) {
          addReminder('booking_ending', {
            id: booking.id,
            bookingNo: booking.bookingNo,
            tableName: booking.tableName,
            memberName: booking.memberName,
            minutesToStart: Math.round(diffMs / (1000 * 60))
          })
        }
      }
    })
  } catch (error) {
    console.error('检查预订时间失败:', error)
  }
}

const startCheckInterval = () => {
  checkTableEnding()
  checkBookingEnding()
  
  checkInterval = setInterval(() => {
    checkTableEnding()
    checkBookingEnding()
  }, 60000)
}

const stopCheckInterval = () => {
  if (checkInterval) {
    clearInterval(checkInterval)
    checkInterval = null
  }
}

export function useNotification() {
  return {
    notificationPermission,
    reminderList,
    checkNotificationPermission,
    showBrowserNotification,
    addReminder,
    removeReminder,
    startCheckInterval,
    stopCheckInterval
  }
}
