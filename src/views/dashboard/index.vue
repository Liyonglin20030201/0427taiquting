<template>
  <div class="dashboard-container">
    <div class="status-cards">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon free">
                <el-icon><Coffee /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ statusCount['空闲'] || 0 }}</div>
                <div class="card-label">空闲桌台</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon using">
                <el-icon><VideoPlay /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ statusCount['使用中'] || 0 }}</div>
                <div class="card-label">使用中</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon booked">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ statusCount['预订'] || 0 }}</div>
                <div class="card-label">已预订</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon maintain">
                <el-icon><Tools /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ statusCount['维护'] || 0 }}</div>
                <div class="card-label">维护中</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon cleaning">
                <el-icon><Brush /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ statusCount['清洁'] || 0 }}</div>
                <div class="card-label">清洁中</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="4">
          <el-card class="status-card">
            <div class="card-content">
              <div class="card-icon total">
                <el-icon><Odometer /></el-icon>
              </div>
              <div class="card-info">
                <div class="card-value">{{ tables.length }}</div>
                <div class="card-label">总计桌台</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <div class="filter-bar">
      <el-card>
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="桌台类型">
            <el-select v-model="filterForm.type" placeholder="全部类型" clearable style="width: 150px">
              <el-option label="中式八球" value="中式八球" />
              <el-option label="斯诺克" value="斯诺克" />
              <el-option label="九球" value="九球" />
            </el-select>
          </el-form-item>
          <el-form-item label="桌台状态">
            <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 150px">
              <el-option label="空闲" value="空闲" />
              <el-option label="使用中" value="使用中" />
              <el-option label="预订" value="预订" />
              <el-option label="维护" value="维护" />
              <el-option label="清洁" value="清洁" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="refreshTables">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
    
    <div class="table-grid">
      <el-card>
        <el-row :gutter="20">
          <el-col
            v-for="table in filteredTables"
            :key="table.id"
            :span="4"
            class="table-item-col"
          >
            <div
              class="table-item"
              :class="getStatusClass(table.status)"
              @click="handleTableClick(table)"
            >
              <div class="table-header">
                <span class="table-name">{{ table.name }}</span>
                <el-tag :type="getStatusTagType(table.status)" size="small">
                  {{ table.status }}
                </el-tag>
              </div>
              <div class="table-body">
                <div class="table-type">
                  <el-icon><Guide /></el-icon>
                  {{ table.type }}
                </div>
                <div class="table-price">
                  <el-icon><Money /></el-icon>
                  ¥{{ table.pricePerHour }}/小时
                </div>
              </div>
              <div class="table-footer">
                <el-space wrap>
                  <el-button
                    v-if="table.status === '空闲'"
                    type="primary"
                    size="small"
                    @click.stop="handleOpenTable(table)"
                  >
                    开台
                  </el-button>
                  <el-button
                    v-if="table.status === '使用中'"
                    type="success"
                    size="small"
                    @click.stop="handleCloseTable(table)"
                  >
                    结账
                  </el-button>
                  <el-button
                    v-if="table.status === '使用中'"
                    type="warning"
                    size="small"
                    @click.stop="handleChangeTable(table)"
                  >
                    换台
                  </el-button>
                  <el-button
                    v-if="table.status === '使用中'"
                    type="primary"
                    size="small"
                    @click.stop="handleOrder(table)"
                  >
                    点单
                  </el-button>
                </el-space>
              </div>
            </div>
          </el-col>
        </el-row>
        
        <el-empty v-if="filteredTables.length === 0" description="暂无符合条件的桌台" />
      </el-card>
    </div>
    
    <el-dialog
      v-model="openTableDialogVisible"
      title="开台"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="openTableFormRef"
        :model="openTableForm"
        :rules="openTableRules"
        label-width="80px"
      >
        <el-form-item label="桌台号">
          <el-input :value="currentTable?.name" disabled />
        </el-form-item>
        <el-form-item label="桌台类型">
          <el-input :value="currentTable?.type" disabled />
        </el-form-item>
        <el-form-item label="会员卡号">
          <el-input v-model="openTableForm.memberNo" placeholder="可选，输入会员卡号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="openTableForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="openTableDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitOpenTable">
          确认开台
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="closeTableDialogVisible"
      title="结账"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form label-width="80px">
        <el-form-item label="桌台号">
          <el-input :value="currentTable?.name" disabled />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-input :value="currentTable?.startTime || '--'" disabled />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-input :value="new Date().toLocaleString()" disabled />
        </el-form-item>
        <el-form-item label="消费时长">
          <el-input :value="closeTableInfo.hours + ' 小时'" disabled />
        </el-form-item>
        <el-form-item label="消费金额">
          <el-input :value="'¥' + closeTableInfo.amount" disabled />
        </el-form-item>
        <el-form-item label="支付方式">
          <el-radio-group v-model="closeTableForm.payMethod">
            <el-radio value="现金">现金</el-radio>
            <el-radio value="微信支付">微信支付</el-radio>
            <el-radio value="支付宝">支付宝</el-radio>
            <el-radio value="会员卡">会员卡</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeTableDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCloseTable">
          确认结账
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="changeTableDialogVisible"
      title="换台"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="changeTableFormRef"
        :model="changeTableForm"
        :rules="changeTableRules"
        label-width="80px"
      >
        <el-form-item label="当前桌台">
          <el-input :value="currentTable?.name" disabled />
        </el-form-item>
        <el-form-item label="目标桌台" prop="toTableId">
          <el-select
            v-model="changeTableForm.toTableId"
            placeholder="请选择目标桌台"
            style="width: 100%"
          >
            <el-option
              v-for="table in freeTables"
              :key="table.id"
              :label="table.name + ' (' + table.type + ')'"
              :value="table.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="changeTableDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitChangeTable">
          确认换台
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="orderDialogVisible"
      title="点单结算"
      width="900px"
      :close-on-click-modal="false"
    >
      <div class="order-dialog-content">
        <div class="order-header">
          <el-descriptions :column="4" border size="small">
            <el-descriptions-item label="桌台号">{{ currentTable?.name }}</el-descriptions-item>
            <el-descriptions-item label="桌台类型">{{ currentTable?.type }}</el-descriptions-item>
            <el-descriptions-item label="开台时间">{{ currentTable?.startTime || '--' }}</el-descriptions-item>
            <el-descriptions-item label="商品总金额">
              <span class="order-total">¥{{ orderTotal }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <el-divider content-position="left">商品列表</el-divider>
        
        <div class="goods-section">
          <div class="goods-categories">
            <el-radio-group v-model="selectedCategoryId" size="small">
              <el-radio-button :value="null">全部</el-radio-button>
              <el-radio-button
                v-for="cat in goodsCategories"
                :key="cat.id"
                :value="cat.id"
              >
                {{ cat.name }}
              </el-radio-button>
            </el-radio-group>
          </div>
          
          <div class="goods-list">
            <el-card
              v-for="goods in filteredGoodsList"
              :key="goods.id"
              class="goods-card"
              shadow="hover"
            >
              <div class="goods-card-content">
                <div class="goods-name">{{ goods.name }}</div>
                <div class="goods-price">¥{{ goods.salePrice }}</div>
                <div class="goods-stock" :class="goods.stock <= 20 ? 'low-stock' : ''">
                  库存: {{ goods.stock }}
                </div>
              </div>
              <div class="goods-card-footer">
                <el-input-number
                  v-model="goods.tempQuantity"
                  :min="0"
                  :max="goods.stock"
                  :disabled="goods.stock === 0"
                  size="small"
                  controls-position="right"
                  @change="updateCart(goods)"
                />
              </div>
            </el-card>
          </div>
        </div>
        
        <el-divider content-position="left">当前账单</el-divider>
        
        <div class="cart-section">
          <el-table :data="cartItems" stripe size="small" v-if="cartItems.length > 0">
            <el-table-column prop="goodsName" label="商品名称" width="200" />
            <el-table-column prop="salePrice" label="单价" width="100">
              <template #default="{ row }">¥{{ row.salePrice }}</template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="120">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.quantity"
                  :min="1"
                  :max="row.maxStock"
                  size="small"
                  controls-position="right"
                  @change="updateCartItemQuantity(row)"
                />
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="小计" width="120">
              <template #default="{ row }">
                <span class="amount-text">¥{{ row.salePrice * row.quantity }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="danger" size="small" link @click="removeFromCart(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-else description="购物车为空，请选择商品" :image-size="80" />
        </div>
        
        <el-divider />
        
        <div class="order-summary">
          <div class="summary-left">
            <el-form :inline="true">
              <el-form-item label="会员折扣">
                <el-select
                  v-model="orderForm.memberDiscount"
                  placeholder="选择会员折扣"
                  clearable
                  style="width: 150px"
                >
                  <el-option :value="1" label="不打折" />
                  <el-option :value="0.95" label="9.5折" />
                  <el-option :value="0.9" label="9折" />
                  <el-option :value="0.85" label="8.5折" />
                  <el-option :value="0.8" label="8折" />
                </el-select>
              </el-form-item>
              <el-form-item label="备注">
                <el-input
                  v-model="orderForm.remark"
                  placeholder="备注"
                  style="width: 200px"
                />
              </el-form-item>
            </el-form>
          </div>
          <div class="summary-right">
            <span class="summary-label">商品金额:</span>
            <span class="summary-value">¥{{ orderTotal }}</span>
            <span class="summary-label" style="margin-left: 20px">折扣金额:</span>
            <span class="summary-value discount">
              -¥{{ discountAmount }}
            </span>
            <span class="summary-label" style="margin-left: 20px; font-size: 16px">应付:</span>
            <span class="summary-value payable">¥{{ payableAmount }}</span>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="orderDialogVisible = false">取消</el-button>
        <el-button
          type="warning"
          :loading="submitting"
          :disabled="cartItems.length === 0"
          @click="saveOrder"
        >
          保存账单
        </el-button>
        <el-button
          type="primary"
          :loading="submitting"
          :disabled="cartItems.length === 0"
          @click="settleOrder"
        >
          立即结算
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTableStatus, openTable, closeTable, changeTable } from '@/api/table'
import { getGoodsList, getGoodsCategoryList, createOrder } from '@/api/goods'

const tables = ref([])
const statusCount = ref({})
const currentTable = ref(null)
const submitting = ref(false)

const openTableDialogVisible = ref(false)
const closeTableDialogVisible = ref(false)
const changeTableDialogVisible = ref(false)
const orderDialogVisible = ref(false)

const openTableFormRef = ref(null)
const changeTableFormRef = ref(null)

const filterForm = reactive({
  type: '',
  status: ''
})

const openTableForm = reactive({
  memberNo: '',
  remark: ''
})

const closeTableForm = reactive({
  payMethod: '微信支付'
})

const changeTableForm = reactive({
  toTableId: null
})

const openTableRules = {
}

const changeTableRules = {
  toTableId: [{ required: true, message: '请选择目标桌台', trigger: 'change' }]
}

const closeTableInfo = reactive({
  hours: 0,
  amount: 0
})

const goodsList = ref([])
const goodsCategories = ref([])
const selectedCategoryId = ref(null)
const cartItems = ref([])

const orderForm = reactive({
  memberDiscount: 1,
  remark: ''
})

const filteredTables = computed(() => {
  let result = tables.value
  
  if (filterForm.type) {
    result = result.filter(t => t.type === filterForm.type)
  }
  
  if (filterForm.status) {
    result = result.filter(t => t.status === filterForm.status)
  }
  
  return result
})

const freeTables = computed(() => {
  return tables.value.filter(t => t.status === '空闲' && t.id !== currentTable.value?.id)
})

const filteredGoodsList = computed(() => {
  if (!selectedCategoryId.value) {
    return goodsList.value
  }
  return goodsList.value.filter(g => g.categoryId === selectedCategoryId.value)
})

const orderTotal = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.salePrice * item.quantity, 0)
})

const discountAmount = computed(() => {
  const discount = orderForm.memberDiscount || 1
  return Math.round(orderTotal.value * (1 - discount) * 100) / 100
})

const payableAmount = computed(() => {
  return orderTotal.value - discountAmount.value
})

const getStatusClass = (status) => {
  const classMap = {
    '空闲': 'status-free',
    '使用中': 'status-using',
    '预订': 'status-booked',
    '维护': 'status-maintain',
    '清洁': 'status-cleaning'
  }
  return classMap[status] || ''
}

const getStatusTagType = (status) => {
  const typeMap = {
    '空闲': 'success',
    '使用中': 'primary',
    '预订': 'warning',
    '维护': 'info',
    '清洁': 'danger'
  }
  return typeMap[status] || 'info'
}

const refreshTables = async () => {
  try {
    const res = await getTableStatus()
    tables.value = res.data.list
    statusCount.value = res.data.statusCount
  } catch (error) {
    console.error('获取桌台状态失败:', error)
  }
}

const handleSearch = () => {
}

const handleReset = () => {
  filterForm.type = ''
  filterForm.status = ''
}

const handleTableClick = (table) => {
  console.log('点击桌台:', table)
}

const handleOpenTable = (table) => {
  currentTable.value = table
  openTableForm.memberNo = ''
  openTableForm.remark = ''
  openTableDialogVisible.value = true
}

const submitOpenTable = async () => {
  submitting.value = true
  try {
    await openTable({
      tableId: currentTable.value.id,
      memberId: null
    })
    ElMessage.success('开台成功')
    openTableDialogVisible.value = false
    refreshTables()
  } catch (error) {
    console.error('开台失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleCloseTable = (table) => {
  currentTable.value = table
  
  const startTime = table.startTime ? new Date(table.startTime) : new Date()
  const endTime = new Date()
  const hours = Math.ceil((endTime - startTime) / (1000 * 60 * 60))
  
  closeTableInfo.hours = hours
  closeTableInfo.amount = hours * (table.pricePerHour || 38)
  closeTableForm.payMethod = '微信支付'
  
  closeTableDialogVisible.value = true
}

const submitCloseTable = async () => {
  submitting.value = true
  try {
    await ElMessageBox.confirm(`确认结账？本次消费金额：¥${closeTableInfo.amount}`, '确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await closeTable({
      tableId: currentTable.value.id
    })
    ElMessage.success('结账成功')
    closeTableDialogVisible.value = false
    refreshTables()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('结账失败:', error)
    }
  } finally {
    submitting.value = false
  }
}

const handleChangeTable = (table) => {
  currentTable.value = table
  changeTableForm.toTableId = null
  changeTableDialogVisible.value = true
}

const submitChangeTable = async () => {
  if (!changeTableFormRef.value) return
  
  await changeTableFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await changeTable({
          fromTableId: currentTable.value.id,
          toTableId: changeTableForm.toTableId
        })
        ElMessage.success('换台成功')
        changeTableDialogVisible.value = false
        refreshTables()
      } catch (error) {
        console.error('换台失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const fetchGoodsList = async () => {
  try {
    const res = await getGoodsList({ page: 1, pageSize: 100 })
    goodsList.value = res.data.list.map(g => ({
      ...g,
      tempQuantity: 0
    }))
  } catch (error) {
    console.error('获取商品列表失败:', error)
  }
}

const fetchGoodsCategories = async () => {
  try {
    const res = await getGoodsCategoryList()
    goodsCategories.value = res.data
  } catch (error) {
    console.error('获取商品分类失败:', error)
  }
}

const handleOrder = (table) => {
  currentTable.value = table
  cartItems.value = []
  orderForm.memberDiscount = 1
  orderForm.remark = ''
  selectedCategoryId.value = null
  
  goodsList.value.forEach(g => {
    g.tempQuantity = 0
  })
  
  orderDialogVisible.value = true
}

const updateCart = (goods) => {
  const quantity = goods.tempQuantity || 0
  
  if (quantity === 0) {
    const index = cartItems.value.findIndex(item => item.goodsId === goods.id)
    if (index !== -1) {
      cartItems.value.splice(index, 1)
    }
  } else {
    const existingItem = cartItems.value.find(item => item.goodsId === goods.id)
    if (existingItem) {
      existingItem.quantity = quantity
    } else {
      cartItems.value.push({
        goodsId: goods.id,
        goodsNo: goods.goodsNo,
        goodsName: goods.name,
        unit: goods.unit,
        salePrice: goods.salePrice,
        quantity: quantity,
        maxStock: goods.stock
      })
    }
  }
}

const updateCartItemQuantity = (item) => {
  const goods = goodsList.value.find(g => g.id === item.goodsId)
  if (goods) {
    goods.tempQuantity = item.quantity
  }
}

const removeFromCart = (item) => {
  const index = cartItems.value.findIndex(i => i.goodsId === item.goodsId)
  if (index !== -1) {
    cartItems.value.splice(index, 1)
    const goods = goodsList.value.find(g => g.id === item.goodsId)
    if (goods) {
      goods.tempQuantity = 0
    }
  }
}

const saveOrder = async () => {
  if (cartItems.value.length === 0) {
    ElMessage.warning('请选择商品')
    return
  }
  
  submitting.value = true
  try {
    const orderData = {
      tableId: currentTable.value.id,
      tableName: currentTable.value.name,
      items: cartItems.value.map(item => ({
        ...item,
        amount: item.salePrice * item.quantity
      })),
      totalAmount: orderTotal.value,
      discountAmount: discountAmount.value,
      payAmount: payableAmount.value,
      remark: orderForm.remark
    }
    
    await createOrder(orderData)
    ElMessage.success('账单已保存')
    orderDialogVisible.value = false
  } catch (error) {
    console.error('保存账单失败:', error)
  } finally {
    submitting.value = false
  }
}

const settleOrder = async () => {
  if (cartItems.value.length === 0) {
    ElMessage.warning('请选择商品')
    return
  }
  
  try {
    await ElMessageBox.confirm(`确认结算？应付金额：¥${payableAmount.value}`, '确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    submitting.value = true
    const orderData = {
      tableId: currentTable.value.id,
      tableName: currentTable.value.name,
      items: cartItems.value.map(item => ({
        ...item,
        amount: item.salePrice * item.quantity
      })),
      totalAmount: orderTotal.value,
      discountAmount: discountAmount.value,
      payAmount: payableAmount.value,
      payMethod: '微信支付',
      remark: orderForm.remark
    }
    
    await createOrder(orderData)
    ElMessage.success('结算成功')
    orderDialogVisible.value = false
  } catch (error) {
    if (error !== 'cancel') {
      console.error('结算失败:', error)
    }
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  refreshTables()
  fetchGoodsList()
  fetchGoodsCategories()
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  .status-cards {
    margin-bottom: 20px;
  }
  
  .status-card {
    /deep/ .el-card__body {
      padding: 20px;
    }
  }
  
  .card-content {
    display: flex;
    align-items: center;
  }
  
  .card-icon {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    color: #fff;
    
    &.free {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    }
    
    &.using {
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    }
    
    &.booked {
      background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
    }
    
    &.maintain {
      background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
    }
    
    &.cleaning {
      background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
    }
    
    &.total {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
  }
  
  .card-info {
    margin-left: 15px;
    
    .card-value {
      font-size: 32px;
      font-weight: bold;
      color: #303133;
    }
    
    .card-label {
      font-size: 14px;
      color: #909399;
      margin-top: 4px;
    }
  }
  
  .filter-bar {
    margin-bottom: 20px;
  }
  
  .table-grid {
    .el-card {
      /deep/ .el-card__body {
        padding: 20px;
      }
    }
    
    .table-item-col {
      margin-bottom: 20px;
    }
    
    .table-item {
      padding: 20px;
      border-radius: 8px;
      border: 2px solid #dcdfe6;
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: translateY(-2px);
      }
      
      &.status-free {
        border-color: #67c23a;
        background: #f0f9eb;
      }
      
      &.status-using {
        border-color: #409eff;
        background: #ecf5ff;
      }
      
      &.status-booked {
        border-color: #e6a23c;
        background: #fdf6ec;
      }
      
      &.status-maintain {
        border-color: #909399;
        background: #f4f4f5;
      }
      
      &.status-cleaning {
        border-color: #f56c6c;
        background: #fef0f0;
      }
    }
    
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      .table-name {
        font-size: 18px;
        font-weight: bold;
        color: #303133;
      }
    }
    
    .table-body {
      margin-bottom: 15px;
      
      .table-type,
      .table-price {
        display: flex;
        align-items: center;
        font-size: 14px;
        color: #606266;
        margin-bottom: 8px;
        
        .el-icon {
          margin-right: 6px;
        }
      }
    }
    
    .table-footer {
      text-align: center;
    }
  }
  
  .order-dialog-content {
    .order-header {
      margin-bottom: 20px;
      
      .order-total {
        font-size: 18px;
        font-weight: bold;
        color: #f56c6c;
      }
    }
    
    .goods-section {
      .goods-categories {
        margin-bottom: 15px;
      }
      
      .goods-list {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 15px;
        max-height: 200px;
        overflow-y: auto;
      }
      
      .goods-card {
        width: 130px;
        
        /deep/ .el-card__body {
          padding: 12px;
        }
        
        .goods-card-content {
          margin-bottom: 10px;
          
          .goods-name {
            font-size: 14px;
            font-weight: bold;
            color: #303133;
            margin-bottom: 5px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          
          .goods-price {
            font-size: 16px;
            font-weight: bold;
            color: #f56c6c;
            margin-bottom: 3px;
          }
          
          .goods-stock {
            font-size: 12px;
            color: #909399;
            
            &.low-stock {
              color: #e6a23c;
            }
          }
        }
        
        .goods-card-footer {
          text-align: center;
        }
      }
    }
    
    .cart-section {
      margin-bottom: 15px;
      max-height: 180px;
      overflow-y: auto;
      
      .amount-text {
        font-weight: bold;
        color: #f56c6c;
      }
    }
    
    .order-summary {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      
      .summary-label {
        font-size: 14px;
        color: #606266;
      }
      
      .summary-value {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
        
        &.discount {
          color: #67c23a;
        }
        
        &.payable {
          font-size: 20px;
          color: #f56c6c;
        }
      }
    }
  }
}
</style>
