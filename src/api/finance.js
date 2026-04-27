import request from '@/utils/request'

export function getIncomeList(params) {
  return request({
    url: '/finance/income/list',
    method: 'get',
    params
  })
}

export function getExpenseList(params) {
  return request({
    url: '/finance/expense/list',
    method: 'get',
    params
  })
}

export function createExpense(data) {
  return request({
    url: '/finance/expense',
    method: 'post',
    data
  })
}

export function getDailyReport(date) {
  return request({
    url: '/finance/report/daily',
    method: 'get',
    params: { date }
  })
}

export function getMonthlyReport(year, month) {
  return request({
    url: '/finance/report/monthly',
    method: 'get',
    params: { year, month }
  })
}

export function getStatistics(params) {
  return request({
    url: '/finance/statistics',
    method: 'get',
    params
  })
}

export function getChartData(params) {
  return request({
    url: '/finance/chart/data',
    method: 'get',
    params
  })
}

export function exportReport(params) {
  return request({
    url: '/finance/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
