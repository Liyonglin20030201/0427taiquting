<template>
  <div class="log-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>日志记录</span>
        </div>
      </template>
      
      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="操作类型">
            <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 150px">
              <el-option label="登录" value="登录" />
              <el-option label="登出" value="登出" />
              <el-option label="开台" value="开台" />
              <el-option label="结账" value="结账" />
              <el-option label="换台" value="换台" />
              <el-option label="商品销售" value="商品销售" />
              <el-option label="会员充值" value="会员充值" />
              <el-option label="会员消费" value="会员消费" />
              <el-option label="新增用户" value="新增用户" />
              <el-option label="修改设置" value="修改设置" />
              <el-option label="系统操作" value="系统操作" />
            </el-select>
          </el-form-item>
          <el-form-item label="操作人">
            <el-input
              v-model="searchForm.operator"
              placeholder="请输入操作人"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="fetchData">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="exportLog">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="type" label="操作类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="所属模块" width="120">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.module }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作描述" width="200" show-overflow-tooltip />
        <el-table-column prop="detail" label="详细信息" show-overflow-tooltip />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '成功' ? 'success' : 'danger'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">
              详情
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
      v-model="detailDialogVisible"
      title="日志详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentLog">
        <el-descriptions-item label="ID">{{ currentLog.id }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag :type="getTypeTagType(currentLog.type)" size="small">
            {{ currentLog.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所属模块">{{ currentLog.module }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentLog.operator }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog.ip }}</el-descriptions-item>
        <el-descriptions-item label="操作状态">
          <el-tag :type="currentLog.status === '成功' ? 'success' : 'danger'" size="small">
            {{ currentLog.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">
          {{ currentLog.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="操作描述" :span="2">
          {{ currentLog.action }}
        </el-descriptions-item>
        <el-descriptions-item label="详细信息" :span="2">
          {{ currentLog.detail }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'
import { getLogList } from '@/api/setting'

const loading = ref(false)
const detailDialogVisible = ref(false)

const searchForm = reactive({
  type: '',
  operator: '',
  dateRange: []
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])
const currentLog = ref(null)

const getTypeTagType = (type) => {
  const typeMap = {
    '登录': 'success',
    '登出': 'info',
    '开台': 'primary',
    '结账': 'success',
    '换台': 'warning',
    '商品销售': 'primary',
    '会员充值': 'success',
    '会员消费': 'warning',
    '新增用户': 'success',
    '修改设置': 'warning',
    '系统操作': 'info'
  }
  return typeMap[type] || 'info'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      type: searchForm.type,
      operator: searchForm.operator
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    const res = await getLogList(params)
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取日志列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.operator = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchData()
}

const handleView = (row) => {
  currentLog.value = row
  detailDialogVisible.value = true
}

const exportLog = () => {
  if (tableData.value.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }
  
  const exportData = tableData.value.map(item => ({
    'ID': item.id,
    '操作类型': item.type,
    '所属模块': item.module,
    '操作描述': item.action,
    '详细信息': item.detail,
    '操作人': item.operator,
    'IP地址': item.ip,
    '状态': item.status,
    '操作时间': item.createTime
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '日志记录')
  XLSX.writeFile(workbook, `日志记录_${new Date().toISOString().split('T')[0]}.xlsx`)
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.log-container {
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
