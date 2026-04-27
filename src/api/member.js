import request from '@/utils/request'

export function getMemberList(params) {
  return request({
    url: '/member/list',
    method: 'get',
    params
  })
}

export function getMemberById(id) {
  return request({
    url: `/member/${id}`,
    method: 'get'
  })
}

export function createMember(data) {
  return request({
    url: '/member',
    method: 'post',
    data
  })
}

export function updateMember(data) {
  return request({
    url: '/member',
    method: 'put',
    data
  })
}

export function deleteMember(id) {
  return request({
    url: `/member/${id}`,
    method: 'delete'
  })
}

export function rechargeMember(data) {
  return request({
    url: '/member/recharge',
    method: 'post',
    data
  })
}

export function getMemberRecords(id, params) {
  return request({
    url: `/member/records/${id}`,
    method: 'get',
    params
  })
}

export function getMemberLevelList() {
  return request({
    url: '/member/level/list',
    method: 'get'
  })
}
