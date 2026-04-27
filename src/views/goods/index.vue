<template>
  <div class="goods-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商品管理</span>
          <el-space>
            <el-button type="success" @click="handleStockIn">
              <el-icon><Plus /></el-icon>
              商品入库
            </el-button>
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增商品
            </el-button>
          </el-space>
        </div>
      </template>
      
      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="关键词">
            <el-input
              v-model="searchForm.keyword"
              placeholder="商品名称/编号"
              clearable
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="商品分类">
            <el-select v-model="searchForm.categoryId" placeholder="全部分类" clearable style="width: 150px">
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="库存状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
              <el-option label="正常" value="正常" />
              <el-option label="库存不足" value="库存不足" />
              <el-option label="缺货" value="缺货" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="goodsNo" label="商品编号" width="140" />
        <el-table-column prop="name" label="商品名称" width="150" />
        <el-table-column prop="categoryName" label="分类" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="purchasePrice" label="进货价" width="100">
          <template #default="{ row }">
            <span>¥{{ row.purchasePrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="salePrice" label="售价" width="100">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.salePrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80">
          <template #default="{ row }">
            <span :class="getStockClass(row.stock)">{{ row.stock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="success" size="small" link @click="handleSingleStockIn(row)">
              入库
            </el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品分类" prop="categoryId">
              <el-select
                v-model="form.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option
                  v-for="category in categories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
                <el-option label="瓶" value="瓶" />
                <el-option label="袋" value="袋" />
                <el-option label="盒" value="盒" />
                <el-option label="根" value="根" />
                <el-option label="只" value="只" />
                <el-option label="块" value="块" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="进货价" prop="purchasePrice">
              <el-input-number
                v-model="form.purchasePrice"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="售价" prop="salePrice">
              <el-input-number
                v-model="form.salePrice"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="初始库存">
          <el-input-number
            v-model="form.stock"
            :min="0"
            :precision="0"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="stockInDialogVisible"
      title="商品入库"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="stockInFormRef"
        :model="stockInForm"
        :rules="stockInRules"
        label-width="100px"
      >
        <el-form-item label="商品">
          <el-select
            v-model="stockInForm.goodsId"
            placeholder="请选择商品"
            style="width: 100%"
            :disabled="!!currentGoods"
          >
            <el-option
              v-for="goods in tableData"
              :key="goods.id"
              :label="goods.name + ' (' + goods.goodsNo + ')'"
              :value="goods.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="当前库存" v-if="currentGoods">
          <el-input :value="currentGoods.stock" disabled />
        </el-form-item>
        
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number
            v-model="stockInForm.quantity"
            :min="1"
            :precision="0"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="入库后库存">
          <el-input
            :value="(currentGoods?.stock || 0) + (stockInForm.quantity || 0)"
            disabled
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input
            v-model="stockInForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockInDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitStockIn">
          确认入库
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getGoodsList,
  getGoodsCategoryList,
  createGoods,
  updateGoods,
  deleteGoods,
  stockIn
} from '@/api/goods'

const loading = ref(false)
const submitting = ref(false)

const dialogVisible = ref(false)
const stockInDialogVisible = ref(false)

const formRef = ref(null)
const stockInFormRef = ref(null)

const dialogTitle = ref('新增商品')
const currentGoods = ref(null)

const searchForm = reactive({
  keyword: '',
  categoryId: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])
const categories = ref([])

const form = reactive({
  id: null,
  name: '',
  categoryId: null,
  unit: '瓶',
  purchasePrice: 0,
  salePrice: 0,
  stock: 0
})

const stockInForm = reactive({
  goodsId: null,
  quantity: 1,
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  purchasePrice: [{ required: true, message: '请输入进货价', trigger: 'blur' }],
  salePrice: [{ required: true, message: '请输入售价', trigger: 'blur' }]
}

const stockInRules = {
  goodsId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }]
}

const getStatusTagType = (status) => {
  const typeMap = {
    '正常': 'success',
    '库存不足': 'warning',
    '缺货': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStockClass = (stock) => {
  if (stock === 0) return 'text-danger'
  if (stock <= 20) return 'text-warning'
  return ''
}

const fetchCategories = async () => {
  try {
    const res = await getGoodsCategoryList()
    categories.value = res.data
  } catch (error) {
    console.error('获取商品分类失败:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getGoodsList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取商品列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.categoryId = ''
  searchForm.status = ''
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.categoryId = null
  form.unit = '瓶'
  form.purchasePrice = 0
  form.salePrice = 0
  form.stock = 0
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增商品'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, row)
  dialogTitle.value = '编辑商品'
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteGoods(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除商品失败:', error)
    }
  }
}

const handleStockIn = () => {
  currentGoods.value = null
  stockInForm.goodsId = null
  stockInForm.quantity = 1
  stockInForm.remark = ''
  stockInDialogVisible.value = true
}

const handleSingleStockIn = (row) => {
  currentGoods.value = row
  stockInForm.goodsId = row.id
  stockInForm.quantity = 1
  stockInForm.remark = ''
  stockInDialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (form.id) {
          await updateGoods(form)
          ElMessage.success('修改成功')
        } else {
          await createGoods(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchData()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const submitStockIn = async () => {
  if (!stockInFormRef.value) return
  
  await stockInFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await ElMessageBox.confirm(`确认入库 ${stockInForm.quantity} 件商品？`, '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await stockIn({
          goodsId: stockInForm.goodsId,
          quantity: stockInForm.quantity,
          remark: stockInForm.remark
        })
        ElMessage.success('入库成功')
        stockInDialogVisible.value = false
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('入库失败:', error)
        }
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  fetchCategories()
  fetchData()
})
</script>

<style lang="scss" scoped>
.goods-container {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .search-form {
    margin-bottom: 20px;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .price-text {
    color: #f56c6c;
    font-weight: bold;
  }
  
  .text-danger {
    color: #f56c6c;
    font-weight: bold;
  }
  
  .text-warning {
    color: #e6a23c;
    font-weight: bold;
  }
}
</style>
