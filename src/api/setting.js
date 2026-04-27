import request from '@/utils/request'

export function getSettingList() {
  return request({
    url: '/setting/list',
    method: 'get'
  })
}

export function updateSetting(data) {
  return request({
    url: '/setting',
    method: 'put',
    data
  })
}

export function getTablePriceList() {
  return request({
    url: '/setting/table-price/list',
    method: 'get'
  })
}

export function createTablePrice(data) {
  return request({
    url: '/setting/table-price',
    method: 'post',
    data
  })
}

export function updateTablePrice(data) {
  return request({
    url: '/setting/table-price',
    method: 'put',
    data
  })
}

export function deleteTablePrice(id) {
  return request({
    url: `/setting/table-price/${id}`,
    method: 'delete'
  })
}

export function getLogList(params) {
  return request({
    url: '/log/list',
    method: 'get',
    params
  })
}

export function getLogById(id) {
  return request({
    url: `/log/${id}`,
    method: 'get'
  })
}

export function getSystemInfo() {
  return request({
    url: '/setting/system/info',
    method: 'get'
  })
}

export function backupDatabase() {
  return request({
    url: '/setting/database/backup',
    method: 'post'
  })
}
