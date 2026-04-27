import request from '@/utils/request'

export function getCommissionStats(params) {
  return request({
    url: '/commission/stats',
    method: 'get',
    params
  })
}

export function getCommissionList(params) {
  return request({
    url: '/commission/list',
    method: 'get',
    params
  })
}

export function getCommissionDetail(id) {
  return request({
    url: `/commission/${id}`,
    method: 'get'
  })
}

export function getCommissionSettings() {
  return request({
    url: '/commission/settings',
    method: 'get'
  })
}

export function updateCommissionSettings(data) {
  return request({
    url: '/commission/settings',
    method: 'put',
    data
  })
}

export function exportCommissionReport(params) {
  return request({
    url: '/commission/export',
    method: 'get',
    params
  })
}
