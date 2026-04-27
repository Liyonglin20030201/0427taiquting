<template>
  <div class="coach-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>教练管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增教练
          </el-button>
        </div>
      </template>
      
      <el-tabs v-model="activeTab">
        <el-tab-pane label="教练列表" name="list">
          <div class="search-form">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="关键词">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="姓名/手机号"
                  clearable
                  style="width: 180px"
                />
              </el-form-item>
              <el-form-item label="状态">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
                  <el-option label="在职" value="在职" />
                  <el-option label="离职" value="离职" />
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
          
          <el-table :data="coachList" v-loading="loading" stripe style="width: 100%">
            <el-table-column prop="coachNo" label="教练编号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="gender" label="性别" width="80" />
            <el-table-column prop="phone" label="联系电话" width="130" />
            <el-table-column prop="level" label="等级" width="100">
              <template #default="{ row }">
                <el-tag :type="row.level === '高级教练' ? 'success' : 'primary'" size="small">
                  {{ row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="pricePerHour" label="单价" width="100">
              <template #default="{ row }">
                <span>¥{{ row.pricePerHour }}/小时</span>
              </template>
            </el-table-column>
            <el-table-column prop="speciality" label="擅长项目" width="200" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === '在职' ? 'success' : 'info'" size="small">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" link @click="handleView(row)">
                  详情
                </el-button>
                <el-button type="success" size="small" link @click="handleSchedule(row)">
                  排班
                </el-button>
                <el-button type="warning" size="small" link @click="handleEdit(row)">
                  编辑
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
              @size-change="fetchCoachList"
              @current-change="fetchCoachList"
            />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="预约列表" name="appointment">
          <div class="search-form">
            <el-form :inline="true" :model="appointmentSearchForm">
              <el-form-item label="预约状态">
                <el-select v-model="appointmentSearchForm.status" placeholder="全部状态" clearable style="width: 150px">
                  <el-option label="待确认" value="待确认" />
                  <el-option label="已确认" value="已确认" />
                  <el-option label="已完成" value="已完成" />
                  <el-option label="已取消" value="已取消" />
                </el-select>
              </el-form-item>
              <el-form-item label="会员姓名">
                <el-input
                  v-model="appointmentSearchForm.memberName"
                  placeholder="请输入会员姓名"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="fetchAppointmentList">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="resetAppointmentSearch">重置</el-button>
                <el-button type="success" @click="handleAddAppointment">
                  <el-icon><Plus /></el-icon>
                  陪练预约
                </el-button>
              </el-form-item>
            </el-form>
          </div>
          
          <el-table :data="appointmentList" v-loading="appointmentLoading" stripe style="width: 100%">
            <el-table-column prop="appointmentNo" label="预约编号" width="160" />
            <el-table-column prop="coachName" label="教练" width="100" />
            <el-table-column prop="memberName" label="会员" width="100" />
            <el-table-column prop="memberPhone" label="联系电话" width="130" />
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column label="时段" width="140">
              <template #default="{ row }">
                <span>{{ row.startTime }} - {{ row.endTime }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="hours" label="时长" width="80">
              <template #default="{ row }">
                <span>{{ row.hours }}小时</span>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="费用" width="100">
              <template #default="{ row }">
                <span>¥{{ row.price }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getAppointmentTagType(row.status)" size="small">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="预约时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === '待确认'"
                  type="success"
                  size="small"
                  link
                  @click="handleConfirmAppointment(row)"
                >
                  确认
                </el-button>
                <el-button
                  v-if="['待确认', '已确认'].includes(row.status)"
                  type="danger"
                  size="small"
                  link
                  @click="handleCancelAppointment(row)"
                >
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="appointmentPagination.page"
              v-model:page-size="appointmentPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="appointmentPagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchAppointmentList"
              @current-change="fetchAppointmentList"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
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
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" :disabled="isView" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" :disabled="isView" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender" :disabled="isView">
                <el-radio label="男">男</el-radio>
                <el-radio label="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="等级" prop="level">
              <el-select v-model="form.level" placeholder="请选择等级" style="width: 100%" :disabled="isView">
                <el-option label="初级教练" value="初级教练" />
                <el-option label="中级教练" value="中级教练" />
                <el-option label="高级教练" value="高级教练" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="单价(元/小时)" prop="pricePerHour">
          <el-input-number
            v-model="form.pricePerHour"
            :min="0"
            :precision="0"
            style="width: 100%"
            :disabled="isView"
          />
        </el-form-item>
        
        <el-form-item label="擅长项目" prop="speciality">
          <el-select
            v-model="form.speciality"
            multiple
            collapse-tags
            placeholder="请选择擅长项目"
            style="width: 100%"
            :disabled="isView"
          >
            <el-option label="中式八球" value="中式八球" />
            <el-option label="斯诺克" value="斯诺克" />
            <el-option label="九球" value="九球" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="简介">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入简介"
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
    
    <el-dialog
      v-model="scheduleDialogVisible"
      title="教练排班"
      width="700px"
    >
      <div class="schedule-filter">
        <el-form :inline="true">
          <el-form-item label="选择日期">
            <el-date-picker
              v-model="scheduleDate"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="fetchScheduleList">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button type="success" @click="handleAddSchedule">
              <el-icon><Plus /></el-icon>
              新增排班
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <el-table :data="scheduleList" v-loading="scheduleLoading" stripe>
        <el-table-column prop="coachName" label="教练" width="100" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column label="时段" width="160">
          <template #default="{ row }">
            <span>{{ row.startTime }} - {{ row.endTime }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '空闲' ? 'success' : 'warning'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button
              v-if="row.status === '空闲'"
              type="danger"
              size="small"
              link
              @click="handleDeleteSchedule(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    
    <el-dialog
      v-model="addScheduleDialogVisible"
      title="新增排班"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="scheduleFormRef"
        :model="scheduleForm"
        :rules="scheduleRules"
        label-width="80px"
      >
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="scheduleForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-time-select
            v-model="scheduleForm.startTime"
            :picker-options="startTimeOptions"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-time-select
            v-model="scheduleForm.endTime"
            :picker-options="endTimeOptions"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="scheduleForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addScheduleDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitSchedule">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="appointmentDialogVisible"
      title="陪练预约"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="appointmentFormRef"
        :model="appointmentForm"
        :rules="appointmentRules"
        label-width="100px"
      >
        <el-form-item label="选择教练" prop="coachId">
          <el-select
            v-model="appointmentForm.coachId"
            placeholder="请选择教练"
            style="width: 100%"
            @change="onCoachChange"
          >
            <el-option
              v-for="coach in availableCoaches"
              :key="coach.id"
              :label="coach.name + ' (' + coach.level + ') - ¥' + coach.pricePerHour + '/小时'"
              :value="coach.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="选择会员" prop="memberId">
          <el-select
            v-model="appointmentForm.memberId"
            filterable
            placeholder="搜索会员姓名或手机号"
            style="width: 100%"
          >
            <el-option
              v-for="member in memberList"
              :key="member.id"
              :label="member.name + ' (' + member.phone + ')'"
              :value="member.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="预约日期" prop="date">
          <el-date-picker
            v-model="appointmentForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        
        <el-form-item label="选择时段" prop="scheduleId">
          <el-select
            v-model="appointmentForm.scheduleId"
            placeholder="请先选择教练和日期"
            style="width: 100%"
            :disabled="!appointmentForm.coachId || !appointmentForm.date"
          >
            <el-option
              v-for="schedule in availableSchedules"
              :key="schedule.id"
              :label="schedule.startTime + ' - ' + schedule.endTime + ' (' + schedule.hours + '小时)'"
              :value="schedule.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="联系电话" prop="memberPhone">
          <el-input
            v-model="appointmentForm.memberPhone"
            placeholder="请输入联系电话"
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input
            v-model="appointmentForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
        
        <el-form-item v-if="selectedSchedule">
          <el-alert
            title="预约费用：¥{{ selectedSchedule.hours * selectedCoach.pricePerHour }} 元"
            type="info"
            :closable="false"
            show-icon
          />
        </el-form-item>
        
        <el-form-item v-if="conflictMessage">
          <el-alert
            :title="conflictMessage"
            type="error"
            :closable="false"
            show-icon
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="appointmentDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" :disabled="conflictMessage || !appointmentForm.scheduleId" @click="submitAppointment">
          确认预约
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCoachList,
  createCoach,
  updateCoach,
  deleteCoach,
  getCoachScheduleList,
  createCoachSchedule,
  deleteCoachSchedule,
  getAppointmentList,
  createAppointment,
  cancelAppointment
} from '@/api/coach'
import { getMemberList } from '@/api/member'

const loading = ref(false)
const submitting = ref(false)
const appointmentLoading = ref(false)
const scheduleLoading = ref(false)

const activeTab = ref('list')

const dialogVisible = ref(false)
const scheduleDialogVisible = ref(false)
const addScheduleDialogVisible = ref(false)
const appointmentDialogVisible = ref(false)

const formRef = ref(null)
const scheduleFormRef = ref(null)
const appointmentFormRef = ref(null)

const isView = ref(false)
const dialogTitle = ref('新增教练')

const currentCoach = ref(null)

const searchForm = reactive({
  keyword: '',
  status: ''
})

const appointmentSearchForm = reactive({
  status: '',
  memberName: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const appointmentPagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const coachList = ref([])
const memberList = ref([])
const appointmentList = ref([])
const scheduleList = ref([])
const scheduleDate = ref([])
const availableSchedules = ref([])
const conflictMessage = ref('')

const form = reactive({
  id: null,
  name: '',
  phone: '',
  gender: '男',
  level: '初级教练',
  pricePerHour: 100,
  speciality: [],
  description: ''
})

const scheduleForm = reactive({
  coachId: null,
  date: '',
  startTime: '09:00',
  endTime: '12:00',
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  level: [{ required: true, message: '请选择等级', trigger: 'change' }],
  pricePerHour: [{ required: true, message: '请输入单价', trigger: 'blur' }]
}

const scheduleRules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const appointmentForm = reactive({
  coachId: null,
  memberId: null,
  memberName: '',
  memberPhone: '',
  date: '',
  scheduleId: null,
  startTime: '',
  endTime: '',
  hours: 0,
  price: 0,
  remark: ''
})

const appointmentRules = {
  coachId: [{ required: true, message: '请选择教练', trigger: 'change' }],
  memberId: [{ required: true, message: '请选择会员', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  scheduleId: [{ required: true, message: '请选择时段', trigger: 'change' }]
}

const availableCoaches = computed(() => {
  return coachList.value.filter(c => c.status === '在职')
})

const selectedCoach = computed(() => {
  return coachList.value.find(c => c.id === appointmentForm.coachId) || {}
})

const selectedMember = computed(() => {
  return memberList.value.find(m => m.id === appointmentForm.memberId) || {}
})

const selectedSchedule = computed(() => {
  return availableSchedules.value.find(s => s.id === appointmentForm.scheduleId) || null
})

const startTimeOptions = reactive({
  start: '08:00',
  step: '00:30',
  end: '20:00'
})

const endTimeOptions = reactive({
  start: '09:00',
  step: '00:30',
  end: '23:30'
})

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7
}

const getAppointmentTagType = (status) => {
  const typeMap = {
    '待确认': 'warning',
    '已确认': 'primary',
    '已完成': 'success',
    '已取消': 'danger'
  }
  return typeMap[status] || 'info'
}

const fetchCoachList = async () => {
  loading.value = true
  try {
    const res = await getCoachList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    coachList.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取教练列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchAppointmentList = async () => {
  appointmentLoading.value = true
  try {
    const res = await getAppointmentList({
      page: appointmentPagination.page,
      pageSize: appointmentPagination.pageSize,
      ...appointmentSearchForm
    })
    appointmentList.value = res.data.list
    appointmentPagination.total = res.data.total
  } catch (error) {
    console.error('获取预约列表失败:', error)
  } finally {
    appointmentLoading.value = false
  }
}

const fetchScheduleList = async () => {
  if (!currentCoach.value) return
  
  scheduleLoading.value = true
  try {
    const params = {
      coachId: currentCoach.value.id,
      page: 1,
      pageSize: 100
    }
    const res = await getCoachScheduleList(params)
    scheduleList.value = res.data.list
  } catch (error) {
    console.error('获取排班列表失败:', error)
  } finally {
    scheduleLoading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchCoachList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  pagination.page = 1
  fetchCoachList()
}

const resetAppointmentSearch = () => {
  appointmentSearchForm.status = ''
  appointmentSearchForm.memberName = ''
  appointmentPagination.page = 1
  fetchAppointmentList()
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.phone = ''
  form.gender = '男'
  form.level = '初级教练'
  form.pricePerHour = 100
  form.speciality = []
  form.description = ''
}

const handleAdd = () => {
  resetForm()
  isView.value = false
  dialogTitle.value = '新增教练'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, row)
  if (row.speciality && typeof row.speciality === 'string') {
    form.speciality = row.speciality.split(',')
  }
  isView.value = false
  dialogTitle.value = '编辑教练'
  dialogVisible.value = true
}

const handleView = (row) => {
  resetForm()
  Object.assign(form, row)
  if (row.speciality && typeof row.speciality === 'string') {
    form.speciality = row.speciality.split(',')
  }
  isView.value = true
  dialogTitle.value = '教练详情'
  dialogVisible.value = true
}

const handleSchedule = (row) => {
  currentCoach.value = row
  scheduleList.value = []
  scheduleDate.value = []
  scheduleDialogVisible.value = true
  fetchScheduleList()
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该教练吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteCoach(row.id)
    ElMessage.success('删除成功')
    fetchCoachList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除教练失败:', error)
    }
  }
}

const handleConfirmAppointment = async (row) => {
  try {
    await ElMessageBox.confirm('确认该预约吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelAppointment(row.id)
    ElMessage.success('确认成功')
    fetchAppointmentList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认预约失败:', error)
    }
  }
}

const handleCancelAppointment = async (row) => {
  try {
    await ElMessageBox.confirm('确定要取消该预约吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelAppointment(row.id)
    ElMessage.success('取消成功')
    fetchAppointmentList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消预约失败:', error)
    }
  }
}

const handleAddSchedule = () => {
  scheduleForm.coachId = currentCoach.value.id
  scheduleForm.date = ''
  scheduleForm.startTime = '09:00'
  scheduleForm.endTime = '12:00'
  scheduleForm.remark = ''
  addScheduleDialogVisible.value = true
}

const handleDeleteSchedule = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该排班吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteCoachSchedule(row.id)
    ElMessage.success('删除成功')
    fetchScheduleList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除排班失败:', error)
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const submitData = {
          ...form,
          speciality: form.speciality.join(',')
        }
        
        if (form.id) {
          await updateCoach(submitData)
          ElMessage.success('修改成功')
        } else {
          await createCoach(submitData)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchCoachList()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const submitSchedule = async () => {
  if (!scheduleFormRef.value) return
  
  await scheduleFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await createCoachSchedule(scheduleForm)
        ElMessage.success('创建成功')
        addScheduleDialogVisible.value = false
        fetchScheduleList()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const fetchMemberList = async () => {
  try {
    const res = await getMemberList({ page: 1, pageSize: 100 })
    memberList.value = res.data.list
  } catch (error) {
    console.error('获取会员列表失败:', error)
  }
}

const resetAppointmentForm = () => {
  appointmentForm.coachId = null
  appointmentForm.memberId = null
  appointmentForm.memberName = ''
  appointmentForm.memberPhone = ''
  appointmentForm.date = ''
  appointmentForm.scheduleId = null
  appointmentForm.startTime = ''
  appointmentForm.endTime = ''
  appointmentForm.hours = 0
  appointmentForm.price = 0
  appointmentForm.remark = ''
  availableSchedules.value = []
  conflictMessage.value = ''
}

const handleAddAppointment = () => {
  resetAppointmentForm()
  appointmentDialogVisible.value = true
}

const onCoachChange = () => {
  appointmentForm.scheduleId = null
  appointmentForm.date = ''
  availableSchedules.value = []
  conflictMessage.value = ''
}

const fetchAvailableSchedules = async () => {
  if (!appointmentForm.coachId || !appointmentForm.date) {
    availableSchedules.value = []
    return
  }
  
  try {
    const res = await getCoachScheduleList({
      coachId: appointmentForm.coachId,
      date: appointmentForm.date,
      page: 1,
      pageSize: 100
    })
    availableSchedules.value = res.data.list.filter(s => s.status === '空闲')
  } catch (error) {
    console.error('获取可用排班失败:', error)
    availableSchedules.value = []
  }
}

const checkScheduleConflict = async () => {
  if (!appointmentForm.coachId || !appointmentForm.date || !appointmentForm.scheduleId) {
    conflictMessage.value = ''
    return
  }
  
  const schedule = availableSchedules.value.find(s => s.id === appointmentForm.scheduleId)
  if (!schedule) {
    conflictMessage.value = ''
    return
  }
  
  try {
    const res = await getAppointmentList({
      coachId: appointmentForm.coachId,
      date: appointmentForm.date,
      page: 1,
      pageSize: 100
    })
    
    const appointments = res.data.list.filter(a => 
      ['待确认', '已确认'].includes(a.status)
    )
    
    const conflict = appointments.some(a => {
      return a.coachId === appointmentForm.coachId &&
        a.date === appointmentForm.date &&
        !(a.endTime <= schedule.startTime || a.startTime >= schedule.endTime)
    })
    
    if (conflict) {
      conflictMessage.value = '该时段已有其他预约，请选择其他时段'
    } else {
      conflictMessage.value = ''
    }
  } catch (error) {
    console.error('检查冲突失败:', error)
    conflictMessage.value = ''
  }
}

const submitAppointment = async () => {
  if (!appointmentFormRef.value) return
  
  await appointmentFormRef.value.validate(async (valid) => {
    if (valid) {
      const member = selectedMember.value
      const coach = selectedCoach.value
      const schedule = selectedSchedule.value
      
      if (!member || !coach || !schedule) {
        ElMessage.error('请完善预约信息')
        return
      }
      
      submitting.value = true
      try {
        const submitData = {
          coachId: coach.id,
          coachName: coach.name,
          memberId: member.id,
          memberName: member.name,
          memberPhone: appointmentForm.memberPhone || member.phone,
          date: appointmentForm.date,
          scheduleId: schedule.id,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          hours: schedule.hours,
          price: schedule.hours * coach.pricePerHour,
          remark: appointmentForm.remark
        }
        
        await createAppointment(submitData)
        ElMessage.success('预约成功')
        appointmentDialogVisible.value = false
        fetchAppointmentList()
      } catch (error) {
        console.error('预约失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

watch(() => appointmentForm.memberId, (val) => {
  if (val) {
    const member = memberList.value.find(m => m.id === val)
    if (member) {
      appointmentForm.memberName = member.name
      if (!appointmentForm.memberPhone) {
        appointmentForm.memberPhone = member.phone
      }
    }
  } else {
    appointmentForm.memberName = ''
  }
})

watch(() => appointmentForm.date, () => {
  appointmentForm.scheduleId = null
  availableSchedules.value = []
  conflictMessage.value = ''
  fetchAvailableSchedules()
})

watch(() => appointmentForm.scheduleId, () => {
  checkScheduleConflict()
})

watch(activeTab, (newVal) => {
  if (newVal === 'appointment') {
    fetchAppointmentList()
    fetchMemberList()
  }
})

onMounted(() => {
  fetchCoachList()
  fetchMemberList()
})
</script>

<style lang="scss" scoped>
.coach-container {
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
  
  .schedule-filter {
    margin-bottom: 20px;
  }
}
</style>
