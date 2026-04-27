import request from '@/utils/request'

export function getBookingList(params) {
  return request({
    url: '/booking/list',
    method: 'get',
    params
  })
}

export function getBookingById(id) {
  return request({
    url: `/booking/${id}`,
    method: 'get'
  })
}

export function createBooking(data) {
  return request({
    url: '/booking',
    method: 'post',
    data
  })
}

export function updateBooking(data) {
  return request({
    url: '/booking',
    method: 'put',
    data
  })
}

export function deleteBooking(id) {
  return request({
    url: `/booking/${id}`,
    method: 'delete'
  })
}

export function cancelBooking(id) {
  return request({
    url: `/booking/cancel/${id}`,
    method: 'post'
  })
}

export function checkInBooking(id) {
  return request({
    url: `/booking/checkin/${id}`,
    method: 'post'
  })
}
