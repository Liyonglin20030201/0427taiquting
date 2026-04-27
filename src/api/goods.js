import request from '@/utils/request'

export function getGoodsList(params) {
  return request({
    url: '/goods/list',
    method: 'get',
    params
  })
}

export function getGoodsById(id) {
  return request({
    url: `/goods/${id}`,
    method: 'get'
  })
}

export function createGoods(data) {
  return request({
    url: '/goods',
    method: 'post',
    data
  })
}

export function updateGoods(data) {
  return request({
    url: '/goods',
    method: 'put',
    data
  })
}

export function deleteGoods(id) {
  return request({
    url: `/goods/${id}`,
    method: 'delete'
  })
}

export function getGoodsCategoryList() {
  return request({
    url: '/goods/category/list',
    method: 'get'
  })
}

export function getStockList(params) {
  return request({
    url: '/goods/stock/list',
    method: 'get',
    params
  })
}

export function stockIn(data) {
  return request({
    url: '/goods/stock/in',
    method: 'post',
    data
  })
}

export function stockOut(data) {
  return request({
    url: '/goods/stock/out',
    method: 'post',
    data
  })
}

export function createOrder(data) {
  return request({
    url: '/goods/order',
    method: 'post',
    data
  })
}

export function getOrderList(params) {
  return request({
    url: '/goods/order/list',
    method: 'get',
    params
  })
}
