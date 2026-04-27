import Mock from 'mockjs'

const categories = [
  { id: 1, name: '饮料', sort: 1 },
  { id: 2, name: '零食', sort: 2 },
  { id: 3, name: '台球用品', sort: 3 },
  { id: 4, name: '其他', sort: 4 }
]

const goods = []

const goodsData = [
  { name: '可乐', unit: '瓶', categoryId: 1, purchasePrice: 2.5, salePrice: 5, stock: 100 },
  { name: '雪碧', unit: '瓶', categoryId: 1, purchasePrice: 2.5, salePrice: 5, stock: 80 },
  { name: '矿泉水', unit: '瓶', categoryId: 1, purchasePrice: 1.5, salePrice: 3, stock: 150 },
  { name: '红茶', unit: '瓶', categoryId: 1, purchasePrice: 3, salePrice: 6, stock: 60 },
  { name: '绿茶', unit: '瓶', categoryId: 1, purchasePrice: 3, salePrice: 6, stock: 60 },
  { name: '薯片', unit: '袋', categoryId: 2, purchasePrice: 5, salePrice: 10, stock: 50 },
  { name: '瓜子', unit: '袋', categoryId: 2, purchasePrice: 3, salePrice: 6, stock: 80 },
  { name: '花生', unit: '盒', categoryId: 2, purchasePrice: 4, salePrice: 8, stock: 40 },
  { name: '台球杆', unit: '根', categoryId: 3, purchasePrice: 200, salePrice: 500, stock: 20 },
  { name: '巧克粉', unit: '盒', categoryId: 3, purchasePrice: 5, salePrice: 15, stock: 100 },
  { name: '手套', unit: '只', categoryId: 3, purchasePrice: 10, salePrice: 25, stock: 50 },
  { name: '擦杆布', unit: '块', categoryId: 3, purchasePrice: 8, salePrice: 20, stock: 30 }
]

goodsData.forEach((item, index) => {
  const category = categories.find(c => c.id === item.categoryId)
  goods.push({
    id: index + 1,
    goodsNo: `GOODS${String(index + 1).padStart(6, '0')}`,
    ...item,
    categoryName: category.name,
    status: item.stock > 20 ? '正常' : item.stock > 0 ? '库存不足' : '缺货',
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
})

const orders = []

for (let i = 1; i <= 30; i++) {
  const goodsCount = Math.floor(Math.random() * 5) + 1
  const items = []
  let totalAmount = 0
  
  for (let j = 0; j < goodsCount; j++) {
    const goodsItem = goods[Math.floor(Math.random() * goods.length)]
    const quantity = Math.floor(Math.random() * 3) + 1
    const amount = goodsItem.salePrice * quantity
    totalAmount += amount
    
    items.push({
      goodsId: goodsItem.id,
      goodsName: goodsItem.name,
      goodsNo: goodsItem.goodsNo,
      unit: goodsItem.unit,
      salePrice: goodsItem.salePrice,
      quantity,
      amount
    })
  }
  
  orders.push({
    id: i,
    orderNo: `ORD${String(Date.now() + i).padStart(12, '0')}`,
    tableId: Math.random() > 0.3 ? Math.floor(Math.random() * 20) + 1 : null,
    tableName: Math.random() > 0.3 ? `A${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}` : null,
    memberId: Math.random() > 0.5 ? Math.floor(Math.random() * 20) + 1 : null,
    memberName: Math.random() > 0.5 ? Mock.Random.cname() : null,
    items,
    totalAmount,
    discountAmount: Math.random() > 0.7 ? Math.floor(totalAmount * 0.1) : 0,
    payAmount: totalAmount - (Math.random() > 0.7 ? Math.floor(totalAmount * 0.1) : 0),
    payMethod: ['微信支付', '支付宝', '现金', '会员卡'][Math.floor(Math.random() * 4)],
    status: '已完成',
    operator: Mock.Random.cname(),
    remark: '',
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

Mock.mock('/api/goods/category/list', 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: categories
  }
})

Mock.mock(/\/api\/goods\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword') || ''
  const categoryId = url.searchParams.get('categoryId') || ''
  const status = url.searchParams.get('status') || ''
  
  let filteredGoods = [...goods]
  
  if (keyword) {
    filteredGoods = filteredGoods.filter(g => 
      g.name.includes(keyword) || 
      g.goodsNo.includes(keyword)
    )
  }
  
  if (categoryId) {
    filteredGoods = filteredGoods.filter(g => g.categoryId === parseInt(categoryId))
  }
  
  if (status) {
    filteredGoods = filteredGoods.filter(g => g.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredGoods.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredGoods.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/goods\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const item = goods.find(g => g.id === id)
  
  if (item) {
    return {
      code: 200,
      message: '获取成功',
      data: item
    }
  }
  
  return {
    code: 400,
    message: '商品不存在',
    data: null
  }
})

Mock.mock('/api/goods', 'post', (options) => {
  const data = JSON.parse(options.body)
  const category = categories.find(c => c.id === data.categoryId)
  
  const newItem = {
    id: goods.length + 1,
    goodsNo: `GOODS${String(goods.length + 1).padStart(6, '0')}`,
    ...data,
    categoryName: category?.name || '',
    stock: 0,
    status: '缺货',
    createTime: new Date().toLocaleString()
  }
  goods.unshift(newItem)
  
  return {
    code: 200,
    message: '创建成功',
    data: null
  }
})

Mock.mock('/api/goods', 'put', (options) => {
  const data = JSON.parse(options.body)
  const index = goods.findIndex(g => g.id === data.id)
  
  if (index !== -1) {
    if (data.categoryId) {
      const category = categories.find(c => c.id === data.categoryId)
      if (category) {
        data.categoryName = category.name
      }
    }
    if (data.stock !== undefined) {
      data.status = data.stock > 20 ? '正常' : data.stock > 0 ? '库存不足' : '缺货'
    }
    goods[index] = { ...goods[index], ...data }
    return {
      code: 200,
      message: '更新成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '商品不存在',
    data: null
  }
})

Mock.mock(/\/api\/goods\/\d+/, 'delete', (options) => {
  const id = parseInt(options.url.split('/').pop())
  const index = goods.findIndex(g => g.id === id)
  
  if (index !== -1) {
    goods.splice(index, 1)
    return {
      code: 200,
      message: '删除成功',
      data: null
    }
  }
  
  return {
    code: 400,
    message: '商品不存在',
    data: null
  }
})

Mock.mock('/api/goods/stock/in', 'post', (options) => {
  const { goodsId, quantity, remark } = JSON.parse(options.body)
  const index = goods.findIndex(g => g.id === goodsId)
  
  if (index !== -1) {
    goods[index].stock += quantity
    goods[index].status = goods[index].stock > 20 ? '正常' : goods[index].stock > 0 ? '库存不足' : '缺货'
    return {
      code: 200,
      message: '入库成功',
      data: {
        stock: goods[index].stock
      }
    }
  }
  
  return {
    code: 400,
    message: '商品不存在',
    data: null
  }
})

Mock.mock(/\/api\/goods\/order\/list(\?.*)?/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword') || ''
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''
  
  let filteredOrders = [...orders]
  
  if (keyword) {
    filteredOrders = filteredOrders.filter(o => 
      o.orderNo.includes(keyword) || 
      (o.memberName && o.memberName.includes(keyword))
    )
  }
  
  if (startDate && endDate) {
    filteredOrders = filteredOrders.filter(o => 
      new Date(o.createTime) >= new Date(startDate) && 
      new Date(o.createTime) <= new Date(endDate + ' 23:59:59')
    )
  }
  
  filteredOrders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = filteredOrders.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list,
      total: filteredOrders.length,
      page,
      pageSize
    }
  }
})

Mock.mock('/api/goods/order', 'post', (options) => {
  const data = JSON.parse(options.body)
  const newOrder = {
    id: orders.length + 1,
    orderNo: `ORD${String(Date.now()).padStart(12, '0')}`,
    ...data,
    status: '已完成',
    createTime: new Date().toLocaleString()
  }
  orders.unshift(newOrder)
  
  return {
    code: 200,
    message: '下单成功',
    data: {
      orderNo: newOrder.orderNo
    }
  }
})
