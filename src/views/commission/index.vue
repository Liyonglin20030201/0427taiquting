<template>
  <div class="commission-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>教练业绩提成统计</span>
          <el-space>
            <el-select v-model="selectedMonth" placeholder="选择月份" style="width: 150px" @change="fetchData">
              <el-option
                v-for="month in monthOptions"
                :key="month.value"
                :label="month.label"
                :value="month.value"
              />
            </el-select>
            <el-button type="primary" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出报表
            </el-button>
            <el-button type="success" @click="handleSettings">
              <el-icon><Setting /></el-icon>
              提成设置
            </el-button>
          </el-space>
        </div>
      </template>
      
      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-icon coach">
                <el-icon><Avatar /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statsSummary.totalCoaches }}</div>
                <div class="stat-label">教练人数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-icon hours">
                <el-icon><Timer /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statsSummary.totalHours }}</div>
                <div class="stat-label">陪练总时长(小时)</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-icon revenue">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ statsSummary.totalRevenue.toLocaleString() }}</div>
                <div class="stat-label">总收入</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-icon commission">
                <el-icon><Coin /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ statsSummary.totalCommission.toLocaleString() }}</div>
                <div class="stat-label">总提成</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-table :data="commissionList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="month" label="月份" width="120" />
        <el-table-column prop="coachNo" label="教练编号" width="120" />
        <el-table-column prop="coachName" label="教练姓名" width="100" />
        <el-table-column prop="level" label="等级" width="120">
          <template #default="{ row }">
            <el-tag :type="row.level === '高级教练' ? 'success' : 'primary'" size="small">
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalHours" label="陪练时长" width="120">
          <template #default="{ row }">
            <span>{{ row.totalHours }} 小时</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalRevenue" label="总收入" width="120">
          <template #default="{ row }">
            <span class="revenue-text">¥{{ row.totalRevenue }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="commissionRate" label="提成比例" width="100">
          <template #default="{ row }">
            <span>{{ (row.commissionRate * 100).toFixed(0) }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="commissionAmount" label="提成金额" width="120">
          <template #default="{ row }">
            <span class="commission-text">¥{{ row.commissionAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已结算' ? 'success' : 'warning'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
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
      title="提成详情"
      width="500px"
    >
      <el-descriptions :column="2" border v-if="currentCommission">
        <el-descriptions-item label="月份">{{ currentCommission.month }}</el-descriptions-item>
        <el-descriptions-item label="教练姓名">{{ currentCommission.coachName }}</el-descriptions-item>
        <el-descriptions-item label="教练等级">{{ currentCommission.level }}</el-descriptions-item>
        <el-descriptions-item label="陪练时长">{{ currentCommission.totalHours }} 小时</el-descriptions-item>
        <el-descriptions-item label="单价">¥{{ currentCommission.pricePerHour }}/小时</el-descriptions-item>
        <el-descriptions-item label="每小时提成">¥{{ currentCommission.hourlyCommission }}</el-descriptions-item>
        <el-descriptions-item label="总收入">
          <span class="revenue-text">¥{{ currentCommission.totalRevenue }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="提成比例">
          <el-tag type="primary">{{ (currentCommission.commissionRate * 100).toFixed(0) }}%</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提成金额" :span="2">
          <span class="commission-amount">¥{{ currentCommission.commissionAmount }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
    
    <el-dialog
      v-model="settingsDialogVisible"
      title="提成设置"
      width="600px"
    >
      <el-form
        ref="settingsFormRef"
        :model="settingsForm"
        :rules="settingsRules"
        label-width="120px"
      >
        <el-divider content-position="left">提成比例规则</el-divider>
        
        <div v-for="(rule, index) in settingsForm.rateRules" :key="index" style="margin-bottom: 15px">
          <el-form-item :label="rule.level + '比例'" :prop="`rateRules.${index}.rate`">
            <el-input-number
              v-model="rule.rate"
              :min="0"
              :max="1"
              :step="0.01"
              :precision="2"
              style="width: 150px"
            />
            <span style="margin-left: 10px; color: #909399">
              {{ (rule.rate * 100).toFixed(0) }}%
            </span>
          </el-form-item>
        </div>
        
        <el-divider content-position="left">教练提成比例</el-divider>
        
        <el-table :data="settingsForm.coachRates" stripe>
          <el-table-column prop="name" label="教练姓名" width="120" />
          <el-table-column prop="level" label="等级" width="120">
            <template #default="{ row }">
              <el-tag size="small">{{ row.level }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="pricePerHour" label="单价" width="120">
            <template #default="{ row }">
              ¥{{ row.pricePerHour }}/小时
            </template>
          </el-table-column>
          <el-table-column label="提成比例" width="200">
            <template #default="{ row }">
              <el-input-number
                v-model="row.rate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                size="small"
              />
              <span style="margin-left: 10px">{{ (row.rate * 100).toFixed(0) }}%</span>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      
      <template #footer>
        <el-button @click="settingsDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitSettings">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'
import {
  getCommissionStats,
  getCommissionList,
  getCommissionSettings,
  updateCommissionSettings,
  exportCommissionReport
} from '@/api/commission'

const loading = ref(false)
const saving = ref(false)

const selectedMonth = ref('')
const monthOptions = computed(() => {
  const options = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = `${date.getFullYear()}年${date.getMonth() + 1}月`
    options.push({ value, label })
  }
  return options
})

const detailDialogVisible = ref(false)
const settingsDialogVisible = ref(false)
const settingsFormRef = ref(null)

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const commissionList = ref([])
const currentCommission = ref(null)

const statsSummary = reactive({
  totalCoaches: 0,
  totalHours: 0,
  totalRevenue: 0,
  totalCommission: 0
})

const settingsForm = reactive({
  defaultRate: 0.2,
  rateRules: [],
  coachRates: []
})

const settingsRules = {
  defaultRate: [{ required: true, message: '请输入默认提成比例', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    
    if (selectedMonth.value) {
      params.month = selectedMonth.value
    }
    
    const statsRes = await getCommissionStats(params)
    const listRes = await getCommissionList(params)
    
    statsSummary.totalCoaches = statsRes.data.summary.totalCoaches
    statsSummary.totalHours = statsRes.data.summary.totalHours
    statsSummary.totalRevenue = statsRes.data.summary.totalRevenue
    statsSummary.totalCommission = statsRes.data.summary.totalCommission
    
    commissionList.value = listRes.data.list
    pagination.total = listRes.data.total
  } catch (error) {
    console.error('获取提成统计失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchSettings = async () => {
  try {
    const res = await getCommissionSettings()
    settingsForm.defaultRate = res.data.defaultRate
    settingsForm.rateRules = res.data.rateRules.map(r => ({ ...r }))
    settingsForm.coachRates = res.data.coaches.map(c => ({ ...c }))
  } catch (error) {
    console.error('获取提成设置失败:', error)
  }
}

const handleView = (row) => {
  currentCommission.value = row
  detailDialogVisible.value = true
}

const handleSettings = () => {
  fetchSettings()
  settingsDialogVisible.value = true
}

const submitSettings = async () => {
  if (!settingsFormRef.value) return
  
  await settingsFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        await updateCommissionSettings({
          rateRules: settingsForm.rateRules,
          coachRates: settingsForm.coachRates
        })
        ElMessage.success('保存成功')
        settingsDialogVisible.value = false
        fetchData()
      } catch (error) {
        console.error('保存设置失败:', error)
      } finally {
        saving.value = false
      }
    }
  })
}

const handleExport = async () => {
  try {
    const params = {}
    if (selectedMonth.value) {
      params.month = selectedMonth.value
    }
    
    const res = await exportCommissionReport(params)
    
    const worksheet = XLSX.utils.json_to_sheet(res.data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '提成统计')
    XLSX.writeFile(workbook, `教练提成统计_${selectedMonth.value || '全部'}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
  }
}

onMounted(() => {
  const now = new Date()
  selectedMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  fetchData()
})
</script>

<style lang="scss" scoped>
.commission-container {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .stat-card {
    display: flex;
    align-items: center;
    
    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: #fff;
      
      &.coach {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      
      &.hours {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }
      
      &.revenue {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
      
      &.commission {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      }
    }
    
    .stat-info {
      margin-left: 15px;
      
      .stat-value {
        font-size: 20px;
        font-weight: bold;
        color: #303133;
      }
      
      .stat-label {
        font-size: 12px;
        color: #909399;
        margin-top: 3px;
      }
    }
  }
  
  .revenue-text {
    color: #409eff;
    font-weight: bold;
  }
  
  .commission-text {
    color: #f56c6c;
    font-weight: bold;
  }
  
  .commission-amount {
    font-size: 20px;
    font-weight: bold;
    color: #f56c6c;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
