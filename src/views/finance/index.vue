<template>
  <div class="finance-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ statistics.todayIncome }}</div>
              <div class="stat-label">今日收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon order">
              <el-icon><List /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.todayOrderCount }} 笔</div>
              <div class="stat-label">今日订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon income">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ statistics.monthIncome }}</div>
              <div class="stat-label">本月收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon profit">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ statistics.monthProfit }}</div>
              <div class="stat-label">本月利润</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-card style="margin-top: 20px">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="收入记录" name="income">
          <div class="search-form">
            <el-form :inline="true" :model="incomeSearchForm">
              <el-form-item label="收入类型">
                <el-select v-model="incomeSearchForm.type" placeholder="全部类型" clearable style="width: 150px">
                  <el-option label="桌台收入" value="桌台收入" />
                  <el-option label="商品收入" value="商品收入" />
                  <el-option label="会员充值" value="会员充值" />
                  <el-option label="教练收入" value="教练收入" />
                </el-select>
              </el-form-item>
              <el-form-item label="日期范围">
                <el-date-picker
                  v-model="incomeSearchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="fetchIncomeList">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="resetIncomeSearch">重置</el-button>
                <el-button type="success" @click="exportIncome">
                  <el-icon><Download /></el-icon>
                  导出
                </el-button>
              </el-form-item>
            </el-form>
          </div>
          
          <el-table :data="incomeList" v-loading="incomeLoading" stripe>
            <el-table-column prop="incomeNo" label="收入编号" width="160" />
            <el-table-column prop="type" label="收入类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getIncomeTagType(row.type)" size="small">
                  {{ row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" width="100">
              <template #default="{ row }">
                <span class="amount-text">¥{{ row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="paymentMethod" label="支付方式" width="100" />
            <el-table-column prop="relatedNo" label="关联单号" width="140" />
            <el-table-column prop="operator" label="操作人" width="100" />
            <el-table-column prop="createTime" label="时间" width="180" />
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="incomePagination.page"
              v-model:page-size="incomePagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="incomePagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchIncomeList"
              @current-change="fetchIncomeList"
            />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="支出记录" name="expense">
          <div class="search-form">
            <el-form :inline="true" :model="expenseSearchForm">
              <el-form-item label="支出类型">
                <el-select v-model="expenseSearchForm.type" placeholder="全部类型" clearable style="width: 150px">
                  <el-option label="员工工资" value="员工工资" />
                  <el-option label="场地租金" value="场地租金" />
                  <el-option label="水电费" value="水电费" />
                  <el-option label="采购支出" value="采购支出" />
                  <el-option label="维护费用" value="维护费用" />
                  <el-option label="其他支出" value="其他支出" />
                </el-select>
              </el-form-item>
              <el-form-item label="日期范围">
                <el-date-picker
                  v-model="expenseSearchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="fetchExpenseList">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="resetExpenseSearch">重置</el-button>
                <el-button type="success" @click="handleAddExpense">
                  <el-icon><Plus /></el-icon>
                  新增支出
                </el-button>
                <el-button type="warning" @click="exportExpense">
                  <el-icon><Download /></el-icon>
                  导出
                </el-button>
              </el-form-item>
            </el-form>
          </div>
          
          <el-table :data="expenseList" v-loading="expenseLoading" stripe>
            <el-table-column prop="expenseNo" label="支出编号" width="160" />
            <el-table-column prop="type" label="支出类型" width="120">
              <template #default="{ row }">
                <el-tag type="danger" size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" width="100">
              <template #default="{ row }">
                <span class="expense-text">-¥{{ row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" show-overflow-tooltip />
            <el-table-column prop="operator" label="操作人" width="100" />
            <el-table-column prop="createTime" label="时间" width="180" />
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="expensePagination.page"
              v-model:page-size="expensePagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="expensePagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchExpenseList"
              @current-change="fetchExpenseList"
            />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="报表统计" name="report">
          <div class="report-container">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>收支趋势图</span>
                    <el-date-picker
                      v-model="chartDateRange"
                      type="daterange"
                      range-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      value-format="YYYY-MM-DD"
                      size="small"
                      style="margin-left: 20px"
                    />
                  </template>
                  <div ref="chartRef" style="height: 300px"></div>
                </el-card>
              </el-col>
              
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>收入构成</span>
                  </template>
                  <div ref="pieChartRef" style="height: 300px"></div>
                </el-card>
              </el-col>
            </el-row>
            
            <el-card style="margin-top: 20px">
              <template #header>
                <div class="report-header">
                  <span>日报/月报</span>
                  <el-radio-group v-model="reportType">
                    <el-radio-button label="daily">日报</el-radio-button>
                    <el-radio-button label="monthly">月报</el-radio-button>
                  </el-radio-group>
                  <el-date-picker
                    v-if="reportType === 'daily'"
                    v-model="reportDate"
                    type="date"
                    placeholder="选择日期"
                    value-format="YYYY-MM-DD"
                    size="small"
                  />
                  <el-date-picker
                    v-else
                    v-model="reportMonth"
                    type="month"
                    placeholder="选择月份"
                    value-format="YYYY-MM"
                    size="small"
                  />
                  <el-button type="primary" size="small" @click="fetchReport">
                    <el-icon><Search /></el-icon>
                    查询
                  </el-button>
                  <el-button type="success" size="small" @click="exportReport">
                    <el-icon><Download /></el-icon>
                    导出
                  </el-button>
                </div>
              </template>
              
              <el-descriptions :column="4" border v-if="reportData">
                <el-descriptions-item label="收入总额">
                  <span class="report-amount">¥{{ reportData.incomeAmount }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="支出总额">
                  <span class="report-expense">-¥{{ reportData.expenseAmount }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="净利润">
                  <span :class="reportData.profit >= 0 ? 'report-profit' : 'report-loss'">
                    {{ reportData.profit >= 0 ? '+' : '' }}¥{{ reportData.profit }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="笔数">
                  <span>{{ reportData.incomeCount + reportData.expenseCount }} 笔</span>
                </el-descriptions-item>
              </el-descriptions>
              
              <el-divider content-position="left">收入明细</el-divider>
              
              <el-table :data="incomeByTypeList" stripe size="small" v-if="reportData">
                <el-table-column prop="type" label="收入类型" />
                <el-table-column prop="amount" label="金额">
                  <template #default="{ row }">
                    <span>¥{{ row.amount }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="percentage" label="占比">
                  <template #default="{ row }">
                    <span>{{ row.percentage }}%</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <el-dialog
      v-model="expenseDialogVisible"
      title="新增支出"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="expenseFormRef"
        :model="expenseForm"
        :rules="expenseRules"
        label-width="100px"
      >
        <el-form-item label="支出类型" prop="type">
          <el-select v-model="expenseForm.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="员工工资" value="员工工资" />
            <el-option label="场地租金" value="场地租金" />
            <el-option label="水电费" value="水电费" />
            <el-option label="采购支出" value="采购支出" />
            <el-option label="维护费用" value="维护费用" />
            <el-option label="其他支出" value="其他支出" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额(元)" prop="amount">
          <el-input-number
            v-model="expenseForm.amount"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="expenseForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="expenseDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitExpense">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'
import {
  getIncomeList,
  getExpenseList,
  createExpense,
  getStatistics,
  getChartData,
  getDailyReport,
  getMonthlyReport
} from '@/api/finance'

const incomeLoading = ref(false)
const expenseLoading = ref(false)
const submitting = ref(false)

const activeTab = ref('income')
const expenseDialogVisible = ref(false)

const expenseFormRef = ref(null)
const chartRef = ref(null)
const pieChartRef = ref(null)

let lineChart = null
let pieChart = null

const incomeSearchForm = reactive({
  type: '',
  dateRange: []
})

const expenseSearchForm = reactive({
  type: '',
  dateRange: []
})

const incomePagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const expensePagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const incomeList = ref([])
const expenseList = ref([])

const statistics = reactive({
  todayIncome: 0,
  todayOrderCount: 0,
  monthIncome: 0,
  monthProfit: 0
})

const reportType = ref('daily')
const reportDate = ref(new Date().toISOString().split('T')[0])
const reportMonth = ref(new Date().toISOString().slice(0, 7))
const chartDateRange = ref([])

const reportData = ref(null)
const incomeByTypeList = ref([])

const expenseForm = reactive({
  type: '',
  amount: 0,
  remark: ''
})

const expenseRules = {
  type: [{ required: true, message: '请选择支出类型', trigger: 'change' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }]
}

const getIncomeTagType = (type) => {
  const typeMap = {
    '桌台收入': 'primary',
    '商品收入': 'success',
    '会员充值': 'warning',
    '教练收入': 'info'
  }
  return typeMap[type] || 'info'
}

const fetchStatistics = async () => {
  try {
    const res = await getStatistics()
    Object.assign(statistics, res.data)
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const fetchIncomeList = async () => {
  incomeLoading.value = true
  try {
    const params = {
      page: incomePagination.page,
      pageSize: incomePagination.pageSize,
      type: incomeSearchForm.type
    }
    
    if (incomeSearchForm.dateRange && incomeSearchForm.dateRange.length === 2) {
      params.startDate = incomeSearchForm.dateRange[0]
      params.endDate = incomeSearchForm.dateRange[1]
    }
    
    const res = await getIncomeList(params)
    incomeList.value = res.data.list
    incomePagination.total = res.data.total
  } catch (error) {
    console.error('获取收入列表失败:', error)
  } finally {
    incomeLoading.value = false
  }
}

const fetchExpenseList = async () => {
  expenseLoading.value = true
  try {
    const params = {
      page: expensePagination.page,
      pageSize: expensePagination.pageSize,
      type: expenseSearchForm.type
    }
    
    if (expenseSearchForm.dateRange && expenseSearchForm.dateRange.length === 2) {
      params.startDate = expenseSearchForm.dateRange[0]
      params.endDate = expenseSearchForm.dateRange[1]
    }
    
    const res = await getExpenseList(params)
    expenseList.value = res.data.list
    expensePagination.total = res.data.total
  } catch (error) {
    console.error('获取支出列表失败:', error)
  } finally {
    expenseLoading.value = false
  }
}

const resetIncomeSearch = () => {
  incomeSearchForm.type = ''
  incomeSearchForm.dateRange = []
  incomePagination.page = 1
  fetchIncomeList()
}

const resetExpenseSearch = () => {
  expenseSearchForm.type = ''
  expenseSearchForm.dateRange = []
  expensePagination.page = 1
  fetchExpenseList()
}

const handleAddExpense = () => {
  expenseForm.type = ''
  expenseForm.amount = 0
  expenseForm.remark = ''
  expenseDialogVisible.value = true
}

const submitExpense = async () => {
  if (!expenseFormRef.value) return
  
  await expenseFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await createExpense(expenseForm)
        ElMessage.success('添加成功')
        expenseDialogVisible.value = false
        fetchExpenseList()
        fetchStatistics()
      } catch (error) {
        console.error('添加支出失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const initCharts = async () => {
  try {
    const res = await getChartData()
    const { dates, incomeData, expenseData } = res.data
    
    await nextTick()
    
    if (chartRef.value) {
      lineChart = echarts.init(chartRef.value)
      const lineOption = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['收入', '支出']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: dates
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '收入',
            type: 'line',
            stack: 'Total',
            data: incomeData,
            smooth: true,
            areaStyle: {
              color: 'rgba(64, 158, 255, 0.3)'
            },
            lineStyle: {
              color: '#409eff'
            },
            itemStyle: {
              color: '#409eff'
            }
          },
          {
            name: '支出',
            type: 'line',
            stack: 'Total',
            data: expenseData,
            smooth: true,
            areaStyle: {
              color: 'rgba(245, 108, 108, 0.3)'
            },
            lineStyle: {
              color: '#f56c6c'
            },
            itemStyle: {
              color: '#f56c6c'
            }
          }
        ]
      }
      lineChart.setOption(lineOption)
    }
    
    if (pieChartRef.value) {
      pieChart = echarts.init(pieChartRef.value)
      const pieData = [
        { value: 35, name: '桌台收入' },
        { value: 25, name: '商品收入' },
        { value: 20, name: '会员充值' },
        { value: 20, name: '教练收入' }
      ]
      
      const pieOption = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: '收入构成',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: true,
              formatter: '{b}: {c}%'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold'
              }
            },
            data: pieData
          }
        ]
      }
      pieChart.setOption(pieOption)
    }
  } catch (error) {
    console.error('初始化图表失败:', error)
  }
}

const fetchReport = async () => {
  try {
    let res
    if (reportType.value === 'daily') {
      res = await getDailyReport(reportDate.value)
    } else {
      const [year, month] = reportMonth.value.split('-')
      res = await getMonthlyReport(parseInt(year), parseInt(month))
    }
    
    reportData.value = res.data
    
    incomeByTypeList.value = Object.entries(res.data.incomeByType || {}).map(([type, amount]) => ({
      type,
      amount,
      percentage: res.data.incomeAmount ? ((amount / res.data.incomeAmount) * 100).toFixed(1) : 0
    }))
  } catch (error) {
    console.error('获取报表失败:', error)
  }
}

const exportIncome = () => {
  const exportData = incomeList.value.map(item => ({
    '收入编号': item.incomeNo,
    '收入类型': item.type,
    '金额': item.amount,
    '支付方式': item.paymentMethod,
    '关联单号': item.relatedNo,
    '操作人': item.operator,
    '时间': item.createTime
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '收入记录')
  XLSX.writeFile(workbook, `收入记录_${new Date().toISOString().split('T')[0]}.xlsx`)
  ElMessage.success('导出成功')
}

const exportExpense = () => {
  const exportData = expenseList.value.map(item => ({
    '支出编号': item.expenseNo,
    '支出类型': item.type,
    '金额': item.amount,
    '备注': item.remark,
    '操作人': item.operator,
    '时间': item.createTime
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '支出记录')
  XLSX.writeFile(workbook, `支出记录_${new Date().toISOString().split('T')[0]}.xlsx`)
  ElMessage.success('导出成功')
}

const exportReport = () => {
  if (!reportData.value) {
    ElMessage.warning('请先查询报表')
    return
  }
  
  const exportData = [
    { '项目': '收入总额', '金额': `¥${reportData.value.incomeAmount}` },
    { '项目': '支出总额', '金额': `-¥${reportData.value.expenseAmount}` },
    { '项目': '净利润', '金额': `${reportData.value.profit >= 0 ? '+' : ''}¥${reportData.value.profit}` },
    { '项目': '总笔数', '金额': `${reportData.value.incomeCount + reportData.value.expenseCount} 笔` }
  ]
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '报表统计')
  XLSX.writeFile(workbook, `财务报表_${reportType.value === 'daily' ? reportDate.value : reportMonth.value}.xlsx`)
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchStatistics()
  fetchIncomeList()
  fetchReport()
  
  if (activeTab.value === 'report') {
    nextTick(() => {
      initCharts()
    })
  }
})

onUnmounted(() => {
  if (lineChart) {
    lineChart.dispose()
  }
  if (pieChart) {
    pieChart.dispose()
  }
})
</script>

<style lang="scss" scoped>
.finance-container {
  .stat-card {
    /deep/ .el-card__body {
      padding: 20px;
    }
  }
  
  .stat-content {
    display: flex;
    align-items: center;
  }
  
  .stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    color: #fff;
    
    &.today {
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    }
    
    &.order {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    }
    
    &.income {
      background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
    }
    
    &.profit {
      background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
    }
  }
  
  .stat-info {
    margin-left: 15px;
    
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #303133;
    }
    
    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-top: 4px;
    }
  }
  
  .search-form {
    margin-bottom: 20px;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .amount-text {
    color: #67c23a;
    font-weight: bold;
  }
  
  .expense-text {
    color: #f56c6c;
    font-weight: bold;
  }
  
  .report-container {
    .report-header {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .report-amount {
      color: #67c23a;
      font-weight: bold;
      font-size: 18px;
    }
    
    .report-expense {
      color: #f56c6c;
      font-weight: bold;
      font-size: 18px;
    }
    
    .report-profit {
      color: #409eff;
      font-weight: bold;
      font-size: 18px;
    }
    
    .report-loss {
      color: #f56c6c;
      font-weight: bold;
      font-size: 18px;
    }
  }
}
</style>
