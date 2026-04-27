import request from '@/utils/request'

export function getCoachList(params) {
  return request({
    url: '/coach/list',
    method: 'get',
    params
  })
}

export function getCoachById(id) {
  return request({
    url: `/coach/${id}`,
    method: 'get'
  })
}

export function createCoach(data) {
  return request({
    url: '/coach',
    method: 'post',
    data
  })
}

export function updateCoach(data) {
  return request({
    url: '/coach',
    method: 'put',
    data
  })
}

export function deleteCoach(id) {
  return request({
    url: `/coach/${id}`,
    method: 'delete'
  })
}

export function getCoachScheduleList(params) {
  return request({
    url: '/coach/schedule/list',
    method: 'get',
    params
  })
}

export function createCoachSchedule(data) {
  return request({
    url: '/coach/schedule',
    method: 'post',
    data
  })
}

export function updateCoachSchedule(data) {
  return request({
    url: '/coach/schedule',
    method: 'put',
    data
  })
}

export function deleteCoachSchedule(id) {
  return request({
    url: `/coach/schedule/${id}`,
    method: 'delete'
  })
}

export function getAppointmentList(params) {
  return request({
    url: '/coach/appointment/list',
    method: 'get',
    params
  })
}

export function createAppointment(data) {
  return request({
    url: '/coach/appointment',
    method: 'post',
    data
  })
}

export function cancelAppointment(id) {
  return request({
    url: `/coach/appointment/cancel/${id}`,
    method: 'post'
  })
}
