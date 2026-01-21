<template>
  <div class="admin-dashboard-page">
    <div class="dashboard-header">
      <h1>管理员控制台</h1>
      <div class="header-actions">
        <!--
        <button class="btn btn-secondary" @click="$router.push('/owner/dashboard')">
          切换到车主端
        </button>
        -->
        <button class="btn btn-danger" @click="handleLogout">退出登录</button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total_owners }}</div>
        <div class="stat-label">车主总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.total_qrcodes }}</div>
        <div class="stat-label">二维码总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.total_requests }}</div>
        <div class="stat-label">请求总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.today_requests }}</div>
        <div class="stat-label">今日请求</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>全局通知配置</h3>
        <button class="btn btn-primary" @click="showConfigModal = true">
          配置通知
        </button>
      </div>
      <div class="config-status">
        <div class="status-item">
          <span class="status-label">邮件通知</span>
          <span :class="['status-badge', globalConfig.smtp_host && globalConfig.smtp_user ? 'success' : 'warning']">
            {{ globalConfig.smtp_host && globalConfig.smtp_user ? '已配置' : '未配置' }}
          </span>
        </div>
        <div class="status-item">
          <span class="status-label">API通知</span>
          <span :class="['status-badge', globalConfig.api_enabled && globalConfig.api_webhook_url ? 'success' : 'warning']">
            {{ globalConfig.api_enabled && globalConfig.api_webhook_url ? '已启用' : '未启用' }}
          </span>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>车主管理</h3>
        <button class="btn btn-primary" @click="showCreateModal = true">
          + 新建车主
        </button>
      </div>

      <div v-if="owners.length === 0" class="empty-state">
        暂无车主
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>姓名</th>
            <th>邮箱</th>
            <th>手机号</th>
            <th>二维码数</th>
            <th>请求数</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="owner in owners" :key="owner.id">
            <td>{{ owner.id }}</td>
            <td>{{ owner.username }}</td>
            <td>{{ owner.name }}</td>
            <td>{{ owner.email || '-' }}</td>
            <td>{{ owner.phone || '-' }}</td>
            <td>{{ owner.qrcode_count }}</td>
            <td>{{ owner.request_count }}</td>
            <td>
              <button class="btn btn-primary btn-sm" @click="editOwner(owner)">
                编辑
              </button>
              <button class="btn btn-danger btn-sm" @click="deleteOwner(owner.id)">
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showCreateModal" class="modal" @click.self="showCreateModal = false">
      <div class="modal-content">
        <h2>新建车主</h2>
        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
        
        <div class="form-group">
          <label>用户名 *</label>
          <input v-model="newOwner.username" type="text" placeholder="请输入用户名" />
        </div>

        <div class="form-group">
          <label>密码 *</label>
          <input v-model="newOwner.password" type="password" placeholder="请输入密码（至少6位）" />
        </div>

        <div class="form-group">
          <label>姓名 *</label>
          <input v-model="newOwner.name" type="text" placeholder="请输入姓名" />
        </div>

        <div class="form-group">
          <label>邮箱</label>
          <input v-model="newOwner.email" type="email" placeholder="请输入邮箱（可选）" />
        </div>

        <div class="form-group">
          <label>手机号</label>
          <input v-model="newOwner.phone" type="tel" placeholder="请输入手机号（可选）" />
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showCreateModal = false">取消</button>
          <button class="btn btn-primary" @click="createOwner" :disabled="modalLoading">
            {{ modalLoading ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showEditModal" class="modal" @click.self="showEditModal = false">
      <div class="modal-content">
        <h2>编辑车主</h2>
        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
        
        <div class="form-group">
          <label>用户名</label>
          <input v-model="editOwnerData.username" type="text" disabled />
          <small class="form-hint">用户名不能修改</small>
        </div>

        <div class="form-group">
          <label>新密码（留空则不修改）</label>
          <input v-model="editOwnerData.password" type="password" placeholder="请输入新密码" />
        </div>

        <div class="form-group">
          <label>姓名</label>
          <input v-model="editOwnerData.name" type="text" />
        </div>

        <div class="form-group">
          <label>邮箱</label>
          <input v-model="editOwnerData.email" type="email" />
        </div>

        <div class="form-group">
          <label>手机号</label>
          <input v-model="editOwnerData.phone" type="tel" />
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showEditModal = false">取消</button>
          <button class="btn btn-primary" @click="updateOwner" :disabled="modalLoading">
            {{ modalLoading ? '更新中...' : '更新' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showConfigModal" class="modal" @click.self="showConfigModal = false">
      <div class="modal-content modal-large">
        <h2>全局通知配置</h2>
        <div v-if="configError" class="alert alert-error">{{ configError }}</div>
        <div v-if="configSuccess" class="alert alert-success">{{ configSuccess }}</div>

        <div class="config-section">
          <h4>邮件通知 (SMTP)</h4>
          <div class="form-group">
            <label>SMTP服务器地址</label>
            <input v-model="configForm.smtp_host" type="text" placeholder="smtp.example.com" />
          </div>
          <div class="form-group-row">
            <div class="form-group half">
              <label>SMTP端口</label>
              <input v-model="configForm.smtp_port" type="number" placeholder="587" />
            </div>
            <div class="form-group half">
              <label>
                <input v-model="configForm.smtp_secure" type="checkbox" />
                SSL/TLS加密
              </label>
            </div>
          </div>
          <div class="form-group">
            <label>SMTP用户名</label>
            <input v-model="configForm.smtp_user" type="text" placeholder="user@example.com" />
          </div>
          <div class="form-group">
            <label>SMTP密码</label>
            <input v-model="configForm.smtp_pass" type="password" placeholder="请输入SMTP密码或授权码" />
          </div>
        </div>

        <div class="config-section">
          <h4>API通知</h4>
          <div class="form-group">
            <label>
              <input v-model="configForm.api_enabled" type="checkbox" />
              启用API通知
            </label>
          </div>
          <template v-if="configForm.api_enabled">
            <div class="form-group">
              <label>Webhook URL</label>
              <input v-model="configForm.api_webhook_url" type="url" placeholder="https://example.com/webhook" />
            </div>
            <div class="form-group">
              <label>API Key</label>
              <input v-model="configForm.api_key" type="text" placeholder="可选" />
            </div>
            <div class="form-group">
              <label>自定义请求头 (JSON)</label>
              <textarea v-model="configForm.api_headers" rows="3" placeholder='{"X-Custom": "value"}'></textarea>
            </div>
          </template>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showConfigModal = false">取消</button>
          <button class="btn btn-secondary" @click="testNotification" :disabled="testLoading">
            {{ testLoading ? '测试中...' : '发送测试' }}
          </button>
          <button class="btn btn-primary" @click="saveConfig" :disabled="configLoading">
            {{ configLoading ? '保存中...' : '保存配置' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import api from '../../api'

const router = useRouter()
const authStore = useAuthStore()

const stats = ref({
  total_owners: 0,
  total_qrcodes: 0,
  total_requests: 0,
  today_requests: 0
})
const globalConfig = ref({
  smtp_host: '',
  smtp_port: '',
  smtp_user: '',
  api_enabled: false,
  api_webhook_url: ''
})
const owners = ref([])
const loading = ref(true)
const error = ref('')

const showCreateModal = ref(false)
const showEditModal = ref(false)
const showConfigModal = ref(false)
const modalError = ref('')
const modalLoading = ref(false)
const configError = ref('')
const configSuccess = ref('')
const configLoading = ref(false)
const testLoading = ref(false)

const newOwner = ref({
  username: '',
  password: '',
  name: '',
  email: '',
  phone: ''
})

const editOwnerData = ref({
  id: null,
  username: '',
  password: '',
  name: '',
  email: '',
  phone: ''
})

const configForm = ref({
  smtp_host: '',
  smtp_port: 587,
  smtp_user: '',
  smtp_pass: '',
  smtp_secure: false,
  api_webhook_url: '',
  api_headers: '{}',
  api_key: '',
  api_enabled: false
})

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    owners.value = await api.get('/admin/owners')

    stats.value.total_owners = owners.value.length
    stats.value.total_qrcodes = owners.value.reduce((sum, o) => sum + o.qrcode_count, 0)
    stats.value.total_requests = owners.value.reduce((sum, o) => sum + o.request_count, 0)

    const today = new Date().toISOString().split('T')[0]
    stats.value.today_requests = owners.value.reduce((sum, o) => {
      return sum + (o.created_at.startsWith(today) ? 1 : 0)
    }, 0)
  } catch (err) {
    error.value = err.error || '加载数据失败'
  } finally {
    loading.value = false
  }
}

const loadConfig = async () => {
  try {
    const config = await api.get('/admin/config')
    globalConfig.value = {
      smtp_host: config.smtp_host,
      smtp_port: config.smtp_port,
      smtp_user: config.smtp_user,
      api_enabled: config.api_enabled,
      api_webhook_url: config.api_webhook_url
    }
    configForm.value = {
      smtp_host: config.smtp_host || '',
      smtp_port: config.smtp_port ? parseInt(config.smtp_port, 10) : 587,
      smtp_user: config.smtp_user || '',
      smtp_pass: '',
      smtp_secure: !!config.smtp_secure,
      api_webhook_url: config.api_webhook_url || '',
      api_headers: config.api_headers || '{}',
      api_key: config.api_key || '',
      api_enabled: !!config.api_enabled
    }
  } catch (err) {
    console.error('加载配置失败:', err)
  }
}

const createOwner = async () => {
  modalError.value = ''
  modalLoading.value = true

  try {
    if (newOwner.value.password.length < 6) {
      modalError.value = '密码至少6位'
      modalLoading.value = false
      return
    }

    await api.post('/admin/owners', newOwner.value)
    showCreateModal.value = false
    newOwner.value = { username: '', password: '', name: '', email: '', phone: '' }
    loadData()
  } catch (err) {
    modalError.value = err.error || '创建车主失败'
  } finally {
    modalLoading.value = false
  }
}

const editOwner = (owner) => {
  editOwnerData.value = {
    id: owner.id,
    username: owner.username,
    password: '',
    name: owner.name,
    email: owner.email || '',
    phone: owner.phone || ''
  }
  showEditModal.value = true
}

const updateOwner = async () => {
  modalError.value = ''
  modalLoading.value = true

  try {
    const updateData = {
      name: editOwnerData.value.name,
      email: editOwnerData.value.email || null,
      phone: editOwnerData.value.phone || null
    }

    if (editOwnerData.value.password) {
      updateData.password = editOwnerData.value.password
    }

    await api.put(`/admin/owners/${editOwnerData.value.id}`, updateData)
    showEditModal.value = false
    loadData()
  } catch (err) {
    modalError.value = err.error || '更新车主失败'
  } finally {
    modalLoading.value = false
  }
}

const deleteOwner = async (id) => {
  if (!confirm('确定要删除这个车主吗？删除后将同时删除其所有二维码和请求数据。')) return

  try {
    await api.delete(`/admin/owners/${id}`)
    loadData()
  } catch (err) {
    error.value = err.error || '删除车主失败'
  }
}

const saveConfig = async () => {
  configError.value = ''
  configSuccess.value = ''
  configLoading.value = true

  try {
    await api.put('/admin/config', configForm.value)
    configSuccess.value = '配置保存成功'
    loadConfig()
    setTimeout(() => {
      showConfigModal.value = false
      configSuccess.value = ''
    }, 1500)
  } catch (err) {
    configError.value = err.error || '保存配置失败'
  } finally {
    configLoading.value = false
  }
}

const testNotification = async () => {
  configError.value = ''
  configSuccess.value = ''
  testLoading.value = true

  try {
    const result = await api.post('/admin/config/test')
    let message = result.message || '测试通知发送完成'
    if (result.results) {
      message += `\n邮件：${result.results.email ? '成功' : '失败'}`
      if (result.results.emailError) {
        message += ` (${result.results.emailError})`
      }
      message += `，API：${result.results.api ? '成功' : '失败'}`
      if (result.results.apiError) {
        message += ` (${result.results.apiError})`
      }
    }
    configSuccess.value = message
  } catch (err) {
    configError.value = err.error || '发送测试通知失败'
  } finally {
    testLoading.value = false
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  loadData()
  loadConfig()
})
</script>

<style scoped>
.admin-dashboard-page {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #007bff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.config-status {
  display: flex;
  gap: 24px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-label {
  font-weight: 500;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.success {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.warning {
  background-color: #fff3cd;
  color: #856404;
}

.config-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #eee;
}

.config-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.config-section h4 {
  margin: 0 0 16px 0;
  color: #333;
}

.form-group-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group.half {
  margin-bottom: 0;
}

.empty-state {
  padding: 40px;
  text-align: center;
  color: #666;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
  margin-right: 4px;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.modal-large {
  max-width: 600px;
}

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.form-hint {
  color: #666;
  font-size: 12px;
}

input:disabled {
  background-color: #f5f5f5;
  color: #666;
}

.alert {
  padding: 12px 16px;
  border-radius: 4px;
  margin-top: 16px;
  white-space: pre-wrap;
  word-break: break-word;
}

.alert-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.alert-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>
