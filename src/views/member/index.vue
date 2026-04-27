<template>
  <div class="member-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>会员管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增会员
          </el-button>
        </div>
      </template>
      
      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="关键词">
            <el-input
              v-model="searchForm.keyword"
              placeholder="姓名/手机号/会员号"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="会员等级">
            <el-select v-model="searchForm.levelId" placeholder="全部等级" clearable style="width: 150px">
              <el-option
                v-for="level in memberLevels"
                :key="level.id"
                :label="level.name"
                :value="level.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
              <el-option label="正常" value="正常" />
              <el-option label="冻结" value="冻结" />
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
        <el-table-column prop="memberNo" label="会员编号" width="140" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="levelName" label="会员等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.levelId)" size="small">
              {{ row.levelName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="余额" width="100">
          <template #default="{ row }">
            <span class="balance-text">¥{{ row.balance }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalRecharge" label="累计充值" width="100">
          <template #default="{ row }">
            <span>¥{{ row.totalRecharge }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="discount" label="折扣" width="80">
          <template #default="{ row }">
            <span>{{ (row.discount * 10).toFixed(1) }}折</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : 'danger'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleView(row)">
              详情
            </el-button>
            <el-button type="success" size="small" link @click="handleRecharge(row)">
              充值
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
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="form.name"
                placeholder="请输入姓名"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input
                v-model="form.phone"
                placeholder="请输入手机号"
                :disabled="isView"
              />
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
            <el-form-item label="会员等级" prop="levelId">
              <el-select
                v-model="form.levelId"
                placeholder="请选择会员等级"
                style="width: 100%"
                :disabled="isView"
              >
                <el-option
                  v-for="level in memberLevels"
                  :key="level.id"
                  :label="level.name"
                  :value="level.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生日">
              <el-date-picker
                v-model="form.birthday"
                type="date"
                placeholder="选择生日"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :disabled="isView"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status" :disabled="isView">
                <el-radio label="正常">正常</el-radio>
                <el-radio label="冻结">冻结</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="地址">
          <el-input
            v-model="form.address"
            placeholder="请输入地址"
            :disabled="isView"
          />
        </el-form-item>
        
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
    
    <el-dialog
      v-model="rechargeDialogVisible"
      title="会员充值"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="rechargeFormRef"
        :model="rechargeForm"
        :rules="rechargeRules"
        label-width="80px"
      >
        <el-form-item label="会员卡号">
          <el-input :value="currentMember?.memberNo" disabled />
        </el-form-item>
        <el-form-item label="会员姓名">
          <el-input :value="currentMember?.name" disabled />
        </el-form-item>
        <el-form-item label="当前余额">
          <el-input :value="'¥' + (currentMember?.balance || 0)" disabled />
        </el-form-item>
        <el-form-item label="充值金额" prop="amount">
          <el-input-number
            v-model="rechargeForm.amount"
            :min="0"
            :precision="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="rechargeForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rechargeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitRecharge">
          确认充值
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="detailDialogVisible"
      title="会员详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="会员编号">{{ currentMember?.memberNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ currentMember?.name }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentMember?.phone }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ currentMember?.gender }}</el-descriptions-item>
        <el-descriptions-item label="会员等级">{{ currentMember?.levelName }}</el-descriptions-item>
        <el-descriptions-item label="折扣">{{ currentMember?.discount ? (currentMember.discount * 10).toFixed(1) + '折' : '-' }}</el-descriptions-item>
        <el-descriptions-item label="当前余额">
          <span class="balance-text">¥{{ currentMember?.balance }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="累计充值">¥{{ currentMember?.totalRecharge }}</el-descriptions-item>
        <el-descriptions-item label="累计消费">¥{{ currentMember?.totalConsume }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentMember?.status === '正常' ? 'success' : 'danger'">
            {{ currentMember?.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="生日">{{ currentMember?.birthday || '-' }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ currentMember?.createTime }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ currentMember?.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentMember?.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>消费记录</el-divider>
      
      <el-table :data="memberRecords" v-loading="recordsLoading" stripe size="small">
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === '充值' ? 'success' : row.type === '消费' ? 'primary' : 'warning'" size="small">
              {{ row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="{ row }">
            <span :class="row.type === '消费' ? 'text-danger' : 'text-success'">
              {{ row.type === '消费' ? '-' : '+' }}¥{{ row.amount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="balanceBefore" label="变动前" width="100">
          <template #default="{ row }">
            ¥{{ row.balanceBefore }}
          </template>
        </el-table-column>
        <el-table-column prop="balanceAfter" label="变动后" width="100">
          <template #default="{ row }">
            ¥{{ row.balanceAfter }}
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="时间" width="180" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMemberList,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  rechargeMember,
  getMemberRecords,
  getMemberLevelList
} from '@/api/member'

const loading = ref(false)
const submitting = ref(false)
const recordsLoading = ref(false)

const dialogVisible = ref(false)
const rechargeDialogVisible = ref(false)
const detailDialogVisible = ref(false)

const formRef = ref(null)
const rechargeFormRef = ref(null)

const isView = ref(false)
const dialogTitle = ref('新增会员')

const searchForm = reactive({
  keyword: '',
  levelId: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])
const memberLevels = ref([])
const memberRecords = ref([])
const currentMember = ref(null)

const form = reactive({
  id: null,
  name: '',
  phone: '',
  gender: '男',
  levelId: 1,
  birthday: '',
  address: '',
  status: '正常',
  remark: ''
})

const rechargeForm = reactive({
  amount: 100,
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  levelId: [{ required: true, message: '请选择会员等级', trigger: 'change' }]
}

const rechargeRules = {
  amount: [{ required: true, message: '请输入充值金额', trigger: 'blur' }]
}

const getLevelTagType = (levelId) => {
  const typeMap = {
    1: 'info',
    2: 'primary',
    3: 'warning',
    4: 'success'
  }
  return typeMap[levelId] || 'info'
}

const fetchMemberLevels = async () => {
  try {
    const res = await getMemberLevelList()
    memberLevels.value = res.data
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMemberList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取会员列表失败:', error)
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
  searchForm.levelId = ''
  searchForm.status = ''
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.phone = ''
  form.gender = '男'
  form.levelId = 1
  form.birthday = ''
  form.address = ''
  form.status = '正常'
  form.remark = ''
}

const handleAdd = () => {
  resetForm()
  isView.value = false
  dialogTitle.value = '新增会员'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, row)
  isView.value = false
  dialogTitle.value = '编辑会员'
  dialogVisible.value = true
}

const handleView = async (row) => {
  currentMember.value = row
  memberRecords.value = []
  detailDialogVisible.value = true
  
  recordsLoading.value = true
  try {
    const res = await getMemberRecords(row.id, { page: 1, pageSize: 20 })
    memberRecords.value = res.data.list
  } catch (error) {
    console.error('获取会员记录失败:', error)
  } finally {
    recordsLoading.value = false
  }
}

const handleRecharge = (row) => {
  currentMember.value = row
  rechargeForm.amount = 100
  rechargeForm.remark = ''
  rechargeDialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该会员吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteMember(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除会员失败:', error)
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
          await updateMember(form)
          ElMessage.success('修改成功')
        } else {
          await createMember(form)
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

const submitRecharge = async () => {
  if (!rechargeFormRef.value) return
  
  await rechargeFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await ElMessageBox.confirm(`确认充值 ¥${rechargeForm.amount} ？`, '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await rechargeMember({
          memberId: currentMember.value.id,
          amount: rechargeForm.amount
        })
        ElMessage.success('充值成功')
        rechargeDialogVisible.value = false
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('充值失败:', error)
        }
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  fetchMemberLevels()
  fetchData()
})
</script>

<style lang="scss" scoped>
.member-container {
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
  
  .balance-text {
    color: #409eff;
    font-weight: bold;
  }
  
  .text-danger {
    color: #f56c6c;
  }
  
  .text-success {
    color: #67c23a;
  }
}
</style>
