import request from '@/utils/request'

export function getTableList(params) {
  return request({
    url: '/table/list',
    method: 'get',
    params
  })
}

export function getTableStatus() {
  return request({
    url: '/table/status',
    method: 'get'
  })
}

export function createTable(data) {
  return request({
    url: '/table',
    method: 'post',
    data
  })
}

export function updateTable(data) {
  return request({
    url: '/table',
    method: 'put',
    data
  })
}

export function deleteTable(id) {
  return request({
    url: `/table/${id}`,
    method: 'delete'
  })
}

export function openTable(data) {
  return request({
    url: '/table/open',
    method: 'post',
    data
  })
}

export function closeTable(data) {
  return request({
    url: '/table/close',
    method: 'post',
    data
  })
}

export function changeTable(data) {
  return request({
    url: '/table/change',
    method: 'post',
    data
  })
}

export function extendTable(data) {
  return request({
    url: '/table/extend',
    method: 'post',
    data
  })
}

export function cleanTable(data) {
  return request({
    url: '/table/clean',
    method: 'post',
    data
  })
}

export function confirmCleanTable(tableId) {
  return request({
    url: `/table/clean/confirm/${tableId}`,
    method: 'post'
  })
}

export function getTableDetail(tableId) {
  return request({
    url: `/table/${tableId}`,
    method: 'get'
  })
}
