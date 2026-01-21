<template>
  <div class="qrcodes-page">
    <div class="page-header">
      <div class="header-left">
        <h1>二维码管理</h1>
        <button class="btn btn-secondary" @click="$router.push('/owner/dashboard')">返回仪表盘</button>
      </div>
      <button class="btn btn-primary" @click="showCreateModal = true">
        + 新建二维码
      </button>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div v-if="qrcodes.length === 0" class="empty-state">
      <p>暂无二维码</p>
      <button class="btn btn-primary mt-4" @click="showCreateModal = true">
        创建第一个二维码
      </button>
    </div>

    <div v-else class="qrcodes-grid">
      <div v-for="qrcode in qrcodes" :key="qrcode.id" class="qrcode-card">
        <div class="qrcode-header">
          <h3>{{ qrcode.name }}</h3>
          <div class="qrcode-status">
            <span :class="`status-badge ${qrcode.status ? 'active' : 'inactive'}`">
              {{ qrcode.status ? '启用' : '停用' }}
            </span>
          </div>
        </div>

        <div class="qrcode-info">
          <p><strong>二维码ID：</strong>{{ qrcode.code_id }}</p>
          <p v-if="qrcode.expiry_date"><strong>有效期：</strong>{{ formatDate(qrcode.expiry_date) }}</p>
          <p v-else><strong>有效期：</strong>永久</p>
          <p><strong>今日请求：</strong>{{ qrcode.request_count_today || 0 }}</p>
        </div>

        <div class="qrcode-actions">
          <button class="btn btn-primary" @click="generateQrcode(qrcode)">
            查看二维码
          </button>
          <button class="btn btn-secondary" @click="editQrcode(qrcode)">
            编辑
          </button>
          <button class="btn btn-danger" @click="deleteQrcode(qrcode.id)">
            删除
          </button>
        </div>
      </div>
    </div>

    <div v-if="showCreateModal" class="modal" @click.self="showCreateModal = false">
      <div class="modal-content">
        <h2>创建二维码</h2>
        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
        
        <div class="form-group">
          <label>二维码名称（如：车牌号）</label>
          <input v-model="newQrcode.name" type="text" placeholder="请输入二维码名称" />
        </div>

        <div class="form-group">
          <label>有效期（可选）</label>
          <input v-model="newQrcode.expiry_date" type="datetime-local" />
          <small class="form-hint">留空表示永久有效</small>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showCreateModal = false">取消</button>
          <button class="btn btn-primary" @click="createQrcode" :disabled="modalLoading">
            {{ modalLoading ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showEditModal" class="modal" @click.self="showEditModal = false">
      <div class="modal-content">
        <h2>编辑二维码</h2>
        <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
        
        <div class="form-group">
          <label>二维码名称</label>
          <input v-model="editQrcodeData.name" type="text" />
        </div>

        <div class="form-group">
          <label>状态</label>
          <select v-model="editQrcodeData.status">
            <option :value="true">启用</option>
            <option :value="false">停用</option>
          </select>
        </div>

        <div class="form-group">
          <label>有效期</label>
          <input v-model="editQrcodeData.expiry_date" type="datetime-local" />
          <small class="form-hint">留空表示永久有效</small>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showEditModal = false">取消</button>
          <button class="btn btn-primary" @click="updateQrcode" :disabled="modalLoading">
            {{ modalLoading ? '更新中...' : '更新' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showQrcodeModal" class="modal" @click.self="showQrcodeModal = false">
      <div class="modal-content qrcode-modal">
        <h2>二维码</h2>
        <p class="qrcode-url">{{ qrcodeUrl }}</p>
        <div v-if="qrcodeImage" class="qrcode-image-container">
          <img :src="qrcodeImage" alt="二维码" />
        </div>
        <div v-else class="loading">生成中...</div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showQrcodeModal = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../api'

const qrcodes = ref([])
const error = ref('')

const showCreateModal = ref(false)
const showEditModal = ref(false)
const showQrcodeModal = ref(false)
const modalError = ref('')
const modalLoading = ref(false)

const newQrcode = ref({ name: '', expiry_date: '' })
const editQrcodeData = ref({ id: null, name: '', status: true, expiry_date: '' })
const qrcodeUrl = ref('')
const qrcodeImage = ref('')

const loadQrcodes = async () => {
  try {
    qrcodes.value = await api.get('/owner/qrcodes')
  } catch (err) {
    error.value = err.error || '加载二维码列表失败'
  }
}

const createQrcode = async () => {
  modalError.value = ''
  modalLoading.value = true

  try {
    await api.post('/owner/qrcodes', {
      name: newQrcode.value.name,
      expiry_date: newQrcode.value.expiry_date || null
    })
    showCreateModal.value = false
    newQrcode.value = { name: '', expiry_date: '' }
    loadQrcodes()
  } catch (err) {
    modalError.value = err.error || '创建二维码失败'
  } finally {
    modalLoading.value = false
  }
}

const editQrcode = (qrcode) => {
  editQrcodeData.value = {
    id: qrcode.id,
    name: qrcode.name,
    status: qrcode.status,
    expiry_date: qrcode.expiry_date ? qrcode.expiry_date.slice(0, 16) : ''
  }
  showEditModal.value = true
}

const updateQrcode = async () => {
  modalError.value = ''
  modalLoading.value = true

  try {
    await api.put(`/owner/qrcodes/${editQrcodeData.value.id}`, {
      name: editQrcodeData.value.name,
      status: editQrcodeData.value.status,
      expiry_date: editQrcodeData.value.expiry_date || null
    })
    showEditModal.value = false
    loadQrcodes()
  } catch (err) {
    modalError.value = err.error || '更新二维码失败'
  } finally {
    modalLoading.value = false
  }
}

const deleteQrcode = async (id) => {
  if (!confirm('确定要删除这个二维码吗？')) return

  try {
    await api.delete(`/owner/qrcodes/${id}`)
    loadQrcodes()
  } catch (err) {
    error.value = err.error || '删除二维码失败'
  }
}

const generateQrcode = async (qrcode) => {
  qrcodeUrl.value = `${window.location.origin}/move/${qrcode.code_id}`
  qrcodeImage.value = ''

  try {
    const response = await api.get(`/owner/qrcodes/${qrcode.id}/qrcode-image`)
    qrcodeImage.value = response.qrcode_image
    showQrcodeModal.value = true
  } catch (err) {
    error.value = err.error || '生成二维码失败'
  }
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadQrcodes()
})
</script>

<style scoped>
.qrcodes-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.qrcodes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.qrcode-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.qrcode-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.qrcode-header h3 {
  margin: 0;
  font-size: 18px;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.active {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background-color: #f8d7da;
  color: #721c24;
}

.qrcode-info p {
  margin: 8px 0;
  font-size: 14px;
  color: #666;
}

.qrcode-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.qrcode-actions button {
  flex: 1;
  font-size: 12px;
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
}

.qrcode-modal {
  max-width: 400px;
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

.qrcode-url {
  background: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  word-break: break-all;
  font-size: 12px;
  margin-bottom: 16px;
}

.qrcode-image-container {
  text-align: center;
}

.qrcode-image-container img {
  max-width: 100%;
  height: auto;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}
</style>
