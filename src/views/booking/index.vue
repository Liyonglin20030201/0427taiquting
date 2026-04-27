<template>
  <div class="booking-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>预订管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增预订
          </el-button>
        </div>
      </template>
      
      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="预订状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 150px">
              <el-option label="待确认" value="待确认" />
              <el-option label="已确认" value="已确认" />
              <el-option label="已完成" value="已完成" />
              <el-option label="已取消" value="已取消" />
            </el-select>
          </el-form-item>
          <el-form-item label="预订日期">
            <el-date-picker
              v-model="searchForm.bookingDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="客户姓名">
            <el-input
              v-model="searchForm.customerName"
              placeholder="请输入客户姓名"
              clearable
              style="width: 150px"
            />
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
        <el-table-column prop="bookingNo" label="预订编号" width="180" />
        <el-table-column prop="tableName" label="桌台" width="100" />
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        <el-table-column prop="customerPhone" label="联系电话" width="140" />
        <el-table-column prop="memberName" label="会员姓名" width="100">
          <template #default="{ row }">
            <span>{{ row.memberName || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="bookingDate" label="预订日期" width="120" />
        <el-table-column label="预订时段" width="160">
          <template #default="{ row }">
            <span>{{ row.startTime }} - {{ row.endTime }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="deposit" label="押金" width="100">
          <template #default="{ row }">
            <span>¥{{ row.deposit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">
              查看
            </el-button>
            <el-button
              v-if="row.status === '待确认'"
              type="success"
              size="small"
              link
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status === '已确认'"
              type="success"
              size="small"
              link
              @click="handleCheckIn(row)"
            >
              签到
            </el-button>
            <el-button
              v-if="['待确认', '已确认'].includes(row.status)"
              type="danger"
              size="small"
              link
              @click="handleCancel(row)"
            >
              取消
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
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="桌台" prop="tableId">
              <el-select
                v-model="form.tableId"
                placeholder="请选择桌台"
                style="width: 100%"
                :disabled="isView"
              >
                <el-option
                  v-for="table in tables"
                  :key="table.id"
                  :label="table.name + ' (' + table.type + ')'"
                  :value="table.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预订日期" prop="bookingDate">
              <el-date-picker
                v-model="form.bookingDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :disabled="isView"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-time-select
                v-model="form.startTime"
                :picker-options="startTimeOptions"
                placeholder="选择开始时间"
                style="width: 100%"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-time-select
                v-model="form.endTime"
                :picker-options="endTimeOptions"
                placeholder="选择结束时间"
                style="width: 100%"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="customerName">
              <el-input
                v-model="form.customerName"
                placeholder="请输入客户姓名"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="customerPhone">
              <el-input
                v-model="form.customerPhone"
                placeholder="请输入联系电话"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="会员卡号">
              <el-input
                v-model="form.memberNo"
                placeholder="可选，输入会员卡号"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="押金(元)" prop="deposit">
              <el-input-number
                v-model="form.deposit"
                :min="0"
                :precision="0"
                style="width: 100%"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="备注">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            :disabled="isView"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button v-if="!isView" type="primary" :loading="submitting" @click="submitForm">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getBookingList, createBooking, updateBooking, cancelBooking, checkInBooking } from '@/api/booking'
import { getTableStatus } from '@/api/table'

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const formRef = ref(null)

const isView = ref(false)
const dialogTitle = ref('新增预订')

const searchForm = reactive({
  status: '',
  bookingDate: '',
  customerName: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])
const tables = ref([])

const form = reactive({
  id: null,
  tableId: null,
  tableName: '',
  bookingDate: '',
  startTime: '09:00',
  endTime: '12:00',
  customerName: '',
  customerPhone: '',
  memberNo: '',
  deposit: 50,
  remark: ''
})

const rules = {
  tableId: [{ required: true, message: '请选择桌台', trigger: 'change' }],
  bookingDate: [{ required: true, message: '请选择预订日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  customerName: [{ required: true, message: '请输入客户姓名', trigger: 'blur' }],
  customerPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const startTimeOptions = reactive({
  start: '08:00',
  step: '00:30',
  end: '20:00'
})

const endTimeOptions = reactive({
  start: '09:00',
  step: '00:30',
  end: '23:30',
  minTime: form.startTime
})

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7
}

const getStatusTagType = (status) => {
  const typeMap = {
    '待确认': 'warning',
    '已确认': 'primary',
    '已完成': 'success',
    '已取消': 'danger'
  }
  return typeMap[status] || 'info'
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getBookingList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取预订列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchTables = async () => {
  try {
    const res = await getTableStatus()
    tables.value = res.data.list.filter(t => t.status === '空闲' || t.status === '预订')
  } catch (error) {
    console.error('获取桌台列表失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.bookingDate = ''
  searchForm.customerName = ''
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = null
  form.tableId = null
  form.tableName = ''
  form.bookingDate = ''
  form.startTime = '09:00'
  form.endTime = '12:00'
  form.customerName = ''
  form.customerPhone = ''
  form.memberNo = ''
  form.deposit = 50
  form.remark = ''
}

const handleAdd = () => {
  resetForm()
  isView.value = false
  dialogTitle.value = '新增预订'
  dialogVisible.value = true
}

const handleView = (row) => {
  resetForm()
  Object.assign(form, row)
  isView.value = true
  dialogTitle.value = '查看预订'
  dialogVisible.value = true
}

const handleConfirm = async (row) => {
  try {
    await ElMessageBox.confirm('确认该预订吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await updateBooking({
      id: row.id,
      status: '已确认'
    })
    ElMessage.success('确认成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认预订失败:', error)
    }
  }
}

const handleCheckIn = async (row) => {
  try {
    await ElMessageBox.confirm('确认签到吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await checkInBooking(row.id)
    ElMessage.success('签到成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('签到失败:', error)
    }
  }
}

const handleCancel = async (row) => {
  try {
    await ElMessageBox.confirm('确定要取消该预订吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelBooking(row.id)
    ElMessage.success('取消成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消预订失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (form.id) {
          await updateBooking(form)
          ElMessage.success('修改成功')
        } else {
          await createBooking(form)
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

onMounted(() => {
  fetchData()
  fetchTables()
})
</script>

<style lang="scss" scoped>
.booking-container {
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
}
</style>
