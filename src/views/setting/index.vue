<template>
  <div class="setting-container">
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础设置" name="basic">
          <el-form
            ref="basicFormRef"
            :model="basicForm"
            :rules="basicRules"
            label-width="120px"
            style="max-width: 600px; margin-top: 20px"
          >
            <el-form-item label="店铺名称" prop="shopName">
              <el-input v-model="basicForm.shopName" placeholder="请输入店铺名称" />
            </el-form-item>
            
            <el-form-item label="联系电话" prop="shopPhone">
              <el-input v-model="basicForm.shopPhone" placeholder="请输入联系电话" />
            </el-form-item>
            
            <el-form-item label="店铺地址">
              <el-input v-model="basicForm.shopAddress" placeholder="请输入店铺地址" />
            </el-form-item>
            
            <el-form-item label="营业时间">
              <el-input v-model="basicForm.businessHours" placeholder="例如：09:00-24:00" />
            </el-form-item>
            
            <el-form-item label="默认桌台单价">
              <el-input-number
                v-model="basicForm.defaultTablePrice"
                :min="0"
                :precision="0"
              />
              <span class="unit-text">元/小时</span>
            </el-form-item>
            
            <el-form-item label="最低计费时长">
              <el-input-number
                v-model="basicForm.minChargeTime"
                :min="0"
                :precision="0"
              />
              <span class="unit-text">分钟</span>
            </el-form-item>
            
            <el-form-item label="自动清洁提醒">
              <el-input-number
                v-model="basicForm.autoCleanTime"
                :min="0"
                :precision="0"
              />
              <span class="unit-text">分钟</span>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="saveBasicSetting">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="桌台价格" name="price">
          <div class="price-header">
            <el-button type="primary" @click="handleAddPrice">
              <el-icon><Plus /></el-icon>
              新增价格
            </el-button>
          </div>
          
          <el-table :data="priceList" v-loading="priceLoading" stripe>
            <el-table-column prop="name" label="桌台类型" width="200" />
            <el-table-column prop="pricePerHour" label="单价" width="120">
              <template #default="{ row }">
                <span class="price-text">¥{{ row.pricePerHour }}/小时</span>
              </template>
            </el-table-column>
            <el-table-column prop="minHours" label="最低时长" width="120">
              <template #default="{ row }">
                <span>{{ row.minHours }} 小时</span>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="说明" show-overflow-tooltip />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" link @click="handleEditPrice(row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" link @click="handleDeletePrice(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="员工管理" name="user">
          <div class="user-header">
            <el-button type="primary" @click="handleAddUser">
              <el-icon><Plus /></el-icon>
              新增员工
            </el-button>
          </div>
          
          <div class="search-form">
            <el-form :inline="true" :model="userSearchForm">
              <el-form-item label="关键词">
                <el-input
                  v-model="userSearchForm.keyword"
                  placeholder="用户名/姓名/手机号"
                  clearable
                  style="width: 180px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="fetchUserList">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="resetUserSearch">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
          
          <el-table :data="userList" v-loading="userLoading" stripe>
            <el-table-column prop="username" label="用户名" width="120" />
            <el-table-column prop="realName" label="姓名" width="100" />
            <el-table-column prop="phone" label="手机号" width="130" />
            <el-table-column prop="role" label="角色" width="100">
              <template #default="{ row }">
                <el-tag :type="getRoleTagType(row.role)" size="small">
                  {{ getRoleName(row.role) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                  {{ row.status === 1 ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" link @click="handleEditUser(row)">
                  编辑
                </el-button>
                <el-button type="warning" size="small" link @click="handleResetPassword(row)">
                  重置密码
                </el-button>
                <el-button type="danger" size="small" link @click="handleDeleteUser(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="userPagination.page"
              v-model:page-size="userPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="userPagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchUserList"
              @current-change="fetchUserList"
            />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="系统信息" name="system">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="系统版本">
              <el-tag>1.0.0</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="运行环境">
              <span>{{ systemInfo.platform }} / {{ systemInfo.architecture }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="Node版本">
              <el-tag type="info">{{ systemInfo.nodeVersion }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="启动时间">
              <span>{{ systemInfo.startTime }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="运行时长">
              <span>{{ systemInfo.uptime }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="最后更新">
              <span>2024-04-01</span>
            </el-descriptions-item>
          </el-descriptions>
          
          <el-divider content-position="left">数据维护</el-divider>
          
          <el-space>
            <el-button type="primary" @click="handleBackup">
              <el-icon><Download /></el-icon>
              数据库备份
            </el-button>
            <el-button type="warning" @click="handleClearCache">
              <el-icon><Delete /></el-icon>
              清理缓存
            </el-button>
          </el-space>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <el-dialog
      v-model="priceDialogVisible"
      :title="priceDialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="priceFormRef"
        :model="priceForm"
        :rules="priceRules"
        label-width="100px"
      >
        <el-form-item label="桌台类型" prop="name">
          <el-input v-model="priceForm.name" placeholder="请输入桌台类型名称" />
        </el-form-item>
        <el-form-item label="单价(元/小时)" prop="pricePerHour">
          <el-input-number
            v-model="priceForm.pricePerHour"
            :min="0"
            :precision="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="最低时长(小时)" prop="minHours">
          <el-input-number
            v-model="priceForm.minHours"
            :min="1"
            :precision="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="说明">
          <el-input
            v-model="priceForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="priceDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitPrice">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="userDialogVisible"
      :title="userDialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input
                v-model="userForm.username"
                placeholder="请输入用户名"
                :disabled="isEditUser"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="userForm.password"
                type="password"
                placeholder="请输入密码"
                show-password
              />
              <span class="form-tip" v-if="isEditUser">留空则不修改</span>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="realName">
              <el-input v-model="userForm.realName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="userForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="经理" value="manager" />
            <el-option label="员工" value="staff" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态">
          <el-radio-group v-model="userForm.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitUser">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getSettingList,
  updateSetting,
  getTablePriceList,
  createTablePrice,
  updateTablePrice,
  deleteTablePrice,
  getSystemInfo,
  backupDatabase
} from '@/api/setting'
import {
  getUserList,
  createUser,
  updateUser,
  deleteUser
} from '@/api/user'

const activeTab = ref('basic')
const saving = ref(false)

const basicFormRef = ref(null)
const priceFormRef = ref(null)
const userFormRef = ref(null)

const priceLoading = ref(false)
const userLoading = ref(false)

const priceDialogVisible = ref(false)
const userDialogVisible = ref(false)

const priceDialogTitle = ref('新增价格')
const userDialogTitle = ref('新增员工')

const isEditUser = ref(false)

const basicForm = reactive({
  shopName: '',
  shopPhone: '',
  shopAddress: '',
  businessHours: '',
  defaultTablePrice: 38,
  minChargeTime: 30,
  autoCleanTime: 15
})

const basicRules = {
  shopName: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  shopPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const priceForm = reactive({
  id: null,
  name: '',
  pricePerHour: 38,
  minHours: 1,
  description: ''
})

const priceRules = {
  name: [{ required: true, message: '请输入桌台类型名称', trigger: 'blur' }],
  pricePerHour: [{ required: true, message: '请输入单价', trigger: 'blur' }],
  minHours: [{ required: true, message: '请输入最低时长', trigger: 'blur' }]
}

const userSearchForm = reactive({
  keyword: ''
})

const userPagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const userForm = reactive({
  id: null,
  username: '',
  password: '',
  realName: '',
  phone: '',
  role: 'staff',
  status: 1
})

const userRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3-20个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20个字符', trigger: 'blur' }
  ],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const priceList = ref([])
const userList = ref([])

const systemInfo = reactive({
  version: '1.0.0',
  nodeVersion: 'v18.0.0',
  platform: 'win32',
  architecture: 'x64',
  startTime: '2024-04-01 00:00:00',
  uptime: '7天 12小时 30分钟'
})

const getRoleName = (role) => {
  const nameMap = {
    admin: '管理员',
    manager: '经理',
    staff: '员工'
  }
  return nameMap[role] || role
}

const getRoleTagType = (role) => {
  const typeMap = {
    admin: 'danger',
    manager: 'warning',
    staff: 'primary'
  }
  return typeMap[role] || 'info'
}

const fetchSettings = async () => {
  try {
    const res = await getSettingList()
    res.data.forEach(item => {
      if (basicForm[item.key] !== undefined) {
        if (typeof basicForm[item.key] === 'number') {
          basicForm[item.key] = parseFloat(item.value)
        } else {
          basicForm[item.key] = item.value
        }
      }
    })
  } catch (error) {
    console.error('获取设置失败:', error)
  }
}

const saveBasicSetting = async () => {
  if (!basicFormRef.value) return
  
  await basicFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        const settings = [
          { key: 'shopName', value: basicForm.shopName },
          { key: 'shopPhone', value: basicForm.shopPhone },
          { key: 'shopAddress', value: basicForm.shopAddress },
          { key: 'businessHours', value: basicForm.businessHours },
          { key: 'defaultTablePrice', value: basicForm.defaultTablePrice.toString() },
          { key: 'minChargeTime', value: basicForm.minChargeTime.toString() },
          { key: 'autoCleanTime', value: basicForm.autoCleanTime.toString() }
        ]
        
        await updateSetting(settings)
        ElMessage.success('保存成功')
      } catch (error) {
        console.error('保存设置失败:', error)
      } finally {
        saving.value = false
      }
    }
  })
}

const fetchPriceList = async () => {
  priceLoading.value = true
  try {
    const res = await getTablePriceList()
    priceList.value = res.data
  } catch (error) {
    console.error('获取价格列表失败:', error)
  } finally {
    priceLoading.value = false
  }
}

const fetchUserList = async () => {
  userLoading.value = true
  try {
    const res = await getUserList({
      page: userPagination.page,
      pageSize: userPagination.pageSize,
      keyword: userSearchForm.keyword
    })
    userList.value = res.data.list
    userPagination.total = res.data.total
  } catch (error) {
    console.error('获取用户列表失败:', error)
  } finally {
    userLoading.value = false
  }
}

const resetUserSearch = () => {
  userSearchForm.keyword = ''
  userPagination.page = 1
  fetchUserList()
}

const resetPriceForm = () => {
  priceForm.id = null
  priceForm.name = ''
  priceForm.pricePerHour = 38
  priceForm.minHours = 1
  priceForm.description = ''
}

const resetUserForm = () => {
  userForm.id = null
  userForm.username = ''
  userForm.password = ''
  userForm.realName = ''
  userForm.phone = ''
  userForm.role = 'staff'
  userForm.status = 1
}

const handleAddPrice = () => {
  resetPriceForm()
  priceDialogTitle.value = '新增价格'
  priceDialogVisible.value = true
}

const handleEditPrice = (row) => {
  resetPriceForm()
  Object.assign(priceForm, row)
  priceDialogTitle.value = '编辑价格'
  priceDialogVisible.value = true
}

const handleDeletePrice = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该价格配置吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteTablePrice(row.id)
    ElMessage.success('删除成功')
    fetchPriceList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除价格失败:', error)
    }
  }
}

const submitPrice = async () => {
  if (!priceFormRef.value) return
  
  await priceFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        if (priceForm.id) {
          await updateTablePrice(priceForm)
          ElMessage.success('修改成功')
        } else {
          await createTablePrice(priceForm)
          ElMessage.success('创建成功')
        }
        priceDialogVisible.value = false
        fetchPriceList()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        saving.value = false
      }
    }
  })
}

const handleAddUser = () => {
  resetUserForm()
  isEditUser.value = false
  userDialogTitle.value = '新增员工'
  userDialogVisible.value = true
}

const handleEditUser = (row) => {
  resetUserForm()
  Object.assign(userForm, row)
  userForm.password = ''
  isEditUser.value = true
  userDialogTitle.value = '编辑员工'
  userDialogVisible.value = true
}

const handleResetPassword = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要重置用户 "${row.username}" 的密码吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await updateUser({
      id: row.id,
      password: '123456'
    })
    ElMessage.success('密码已重置为: 123456')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重置密码失败:', error)
    }
  }
}

const handleDeleteUser = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除用户 "${row.username}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    fetchUserList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
    }
  }
}

const submitUser = async () => {
  if (!userFormRef.value) return
  
  if (isEditUser.value && !userForm.password) {
    delete userForm.password
  }
  
  await userFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        if (userForm.id) {
          await updateUser(userForm)
          ElMessage.success('修改成功')
        } else {
          await createUser(userForm)
          ElMessage.success('创建成功')
        }
        userDialogVisible.value = false
        fetchUserList()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        saving.value = false
      }
    }
  })
}

const handleBackup = async () => {
  try {
    const res = await backupDatabase()
    ElMessage.success(`备份成功，文件: ${res.data.backupFile}`)
  } catch (error) {
    console.error('备份失败:', error)
  }
}

const handleClearCache = async () => {
  try {
    await ElMessageBox.confirm('确定要清理缓存吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    localStorage.clear()
    sessionStorage.clear()
    ElMessage.success('清理成功')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清理缓存失败:', error)
    }
  }
}

onMounted(() => {
  fetchSettings()
  fetchPriceList()
  fetchUserList()
})
</script>

<style lang="scss" scoped>
.setting-container {
  .price-header,
  .user-header {
    margin-bottom: 20px;
  }
  
  .search-form {
    margin-bottom: 20px;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .unit-text {
    margin-left: 10px;
    color: #909399;
  }
  
  .price-text {
    color: #409eff;
    font-weight: bold;
  }
  
  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
    display: block;
  }
}
</style>
