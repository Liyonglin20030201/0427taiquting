import request from '@/utils/request'

export function getReminderList(params) {
  return request({
    url: '/reminder/list',
    method: 'get',
    params
  })
}

export function markReminderRead(id) {
  return request({
    url: `/reminder/read/${id}`,
    method: 'post'
  })
}

export function sendSMS(data) {
  return request({
    url: '/reminder/sms',
    method: 'post',
    data
  })
}

export function getReminderSettings() {
  return request({
    url: '/reminder/settings',
    method: 'get'
  })
}

export function updateReminderSettings(data) {
  return request({
    url: '/reminder/settings',
    method: 'put',
    data
  })
}
