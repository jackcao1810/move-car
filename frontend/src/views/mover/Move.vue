<template>
  <div class="move-page">
    <div class="move-container">
      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <div v-if="loading" class="loading">加载中...</div>

      <template v-else>
        <div v-if="!hasCreatedRequest" class="request-form-card">
          <div class="card-header">
            <h1>临时停靠，请多关照</h1>
            <p>{{ qrcodeInfo.name }}</p>
          </div>

          <form @submit.prevent="submitRequest">
            <div class="form-group">
              <label for="moverPhone">联系电话（可选）</label>
              <input
                id="moverPhone"
                v-model="requestForm.mover_phone"
                type="tel"
                placeholder="请输入您的手机号（可选）"
                maxlength="11"
              />
              <small class="form-hint" style="display: block; margin-top: 4px; color: #666; font-size: 12px;">
                手机号仅用于车主联系，可选填
              </small>
            </div>

            <div class="form-group">
              <label for="message">留言 *</label>
              <textarea
                id="message"
                v-model="requestForm.message"
                placeholder="请输入留言，如：请挪一下车，谢谢！（必填）"
                rows="3"
                required
              ></textarea>
              <small class="form-hint" style="display: block; margin-top: 4px; color: #666; font-size: 12px;">
                请填写留言以便车主了解情况
              </small>
            </div>

            <button type="submit" class="btn btn-primary btn-block" :disabled="submitting">
              {{ submitting ? '发送中...' : '一键呼叫挪车' }}
            </button>
          </form>
        </div>

        <div v-else class="request-chat-card">
           <div class="chat-header">
             <h1>挪车请求</h1>
             <p>{{ qrcodeInfo.name }}</p>
             <span :class="`status-badge status-${requestStatus}`">
               {{ requestStatus === 'pending' ? '待处理' : '已完成' }}
             </span>
           </div>

          <div class="original-message">
            <label>您的留言</label>
            <p>{{ requestForm.message || '无留言' }}</p>
            <small>{{ formatDate(requestCreatedTime) }}</small>
          </div>

          <div class="messages-section">
            <h3>消息记录</h3>
            
            <div v-if="messages.length === 0" class="empty-messages">
              暂无消息
            </div>

            <div v-else class="messages-list">
              <div 
                v-for="message in messages" 
                :key="message.id" 
                :class="`message-item ${message.sender_type === 'owner' ? 'owner' : 'mover'}`"
              >
                <div class="message-header">
                  <span class="sender-name">
                    {{ message.sender_type === 'owner' ? '车主' : '您' }}
                  </span>
                  <span class="message-time">{{ formatTime(message.created_at) }}</span>
                </div>
                <div class="message-content">
                  {{ message.content }}
                </div>
              </div>
           </div>
          </div>
          <form @submit.prevent="sendMessage" class="message-form">
            <div v-if="messageError" class="alert alert-error">{{ messageError }}</div>
            <div class="form-group">
              <textarea
                v-model="newMessage"
                placeholder="请输入消息..."
                rows="3"
                :disabled="requestStatus !== 'pending'"
              ></textarea>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary" :disabled="!newMessage.trim() || sending">
                {{ sending ? '发送中...' : '发送' }}
              </button>
            </div>
          </form>

          <div v-if="hasCreatedRequest" class="footer-actions">
            <button type="button" class="btn btn-green" @click="clearLocalStorage">
              结束对话
            </button>
          </div>
        </div>
       </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../api'

const route = useRoute()
const codeId = computed(() => route.params.codeId)

const loading = ref(true)
const error = ref('')
const qrcodeInfo = ref({})
const requestStatus = ref('pending')
const requestCreatedTime = ref('')
const messages = ref([])

const hasCreatedRequest = ref(false)
const savedRequestId = ref('')

const requestForm = ref({
  mover_phone: '',
  message: ''
})

const submitting = ref(false)
const newMessage = ref('')
const sending = ref(false)
const messageError = ref('')

let refreshInterval = null

const loadQrcodeInfo = async () => {
  try {
    qrcodeInfo.value = await api.get(`/qrcodes/${codeId.value}/public`)
  } catch (err) {
    error.value = err.error || '二维码无效'
  }
}

const submitRequest = async () => {
  error.value = ''
  submitting.value = true

  try {
    const response = await api.post('/requests', {
      code_id: codeId.value,
      ...requestForm.value
    })
    hasCreatedRequest.value = true
    savedRequestId.value = response.request_id
    
    saveToLocalStorage(response.request_id)
    
    await loadMessages()
  } catch (err) {
    error.value = err.error || '发送请求失败'
  } finally {
    submitting.value = false
  }
}

const saveToLocalStorage = (requestId) => {
  const data = {
    request_id: requestId,
    phone: requestForm.value.mover_phone,
    message: requestForm.value.message,
    timestamp: Date.now()
  }
  localStorage.setItem(`movecar_${codeId.value}`, JSON.stringify(data))
}

const loadFromLocalStorage = () => {
  const savedData = localStorage.getItem(`movecar_${codeId.value}`)
  if (savedData) {
    try {
      const data = JSON.parse(savedData)
      
      const EXPIRY_TIME = 24 * 60 * 60 * 1000
      const isExpired = Date.now() - data.timestamp > EXPIRY_TIME
      
      if (isExpired) {
        clearLocalStorage()
        return null
      }
      
      return data
    } catch (e) {
      console.error('解析localStorage失败:', e)
      clearLocalStorage()
      return null
    }
  }
  return null
}

const clearLocalStorage = () => {
  localStorage.removeItem(`movecar_${codeId.value}`)
  savedRequestId.value = ''
  hasCreatedRequest.value = false
  requestForm.value.mover_phone = ''
  requestForm.value.message = ''
  messages.value = []
}

const loadMessages = async () => {
  if (!savedRequestId.value) return

  try {
    const response = await api.get(`/requests/${savedRequestId.value}`)
    requestStatus.value = response.status
    requestCreatedTime.value = response.created_at
    messages.value = response.messages || []
    error.value = ''
  } catch (err) {
    console.error('加载消息失败:', err)
    if (err.status === 404) {
      clearLocalStorage()
      error.value = '该请求已不存在，请重新提交'
    } else {
      error.value = err.error || '加载消息失败'
    }
  }
}

const sendMessage = async () => {
  messageError.value = ''
  sending.value = true

  try {
    await api.post(`/requests/${savedRequestId.value}/messages`, {
      content: newMessage.value.trim()
    })
    newMessage.value = ''
    await loadMessages()
  } catch (err) {
    messageError.value = err.error || '发送消息失败'
  } finally {
    sending.value = false
  }
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatTime = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

onMounted(async () => {
  await loadQrcodeInfo()

  const savedData = loadFromLocalStorage()
  console.log('Saved Data:', savedData)
  if (savedData) {
    savedRequestId.value = savedData.request_id
    hasCreatedRequest.value = true
    requestForm.value.mover_phone = savedData.phone || ''
    requestForm.value.message = savedData.message || ''
    await loadMessages()
  }

  loading.value = false

  refreshInterval = setInterval(() => {
    if (hasCreatedRequest.value) {
      loadMessages()
    }
  }, 5000)
})

onUnmounted(() => {
  console.log('Component unmounted')
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }

  if (hasCreatedRequest.value && savedRequestId.value) {
    saveToLocalStorage(savedRequestId.value)
  }
})
</script>

<style scoped>
.move-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.move-container {
  width: 100%;
  max-width: 500px;
}

.request-form-card,
.request-chat-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header,
.chat-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 24px;
  text-align: center;
}

.card-header h1,
.chat-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
}

.card-header p,
.chat-header p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.header-actions {
  text-align: center;
  padding: 0 24px 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 12px;
}

.status-pending {
  background-color: rgba(255, 193, 7, 0.2);
  color: white;
}

.status-completed {
  background-color: rgba(40, 167, 69, 0.2);
  color: white;
}

.request-form-card form {
  padding: 24px;
}

.original-message {
  background: #f8f9fa;
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.original-message label {
  font-size: 12px;
  color: #666;
  display: block;
  margin-bottom: 8px;
}

.original-message p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.original-message small {
  color: #999;
  font-size: 12px;
}

.messages-section {
  padding: 24px;
  max-height: 500px;
  overflow-y: auto;
}

.messages-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
}

.empty-messages {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.message-item {
  display: flex;
  flex-direction: column;
  max-width: 80%;
}

.message-item.owner {
  align-self: flex-end;
}

.message-item.mover {
  align-self: flex-start;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 12px;
}

.sender-name {
  font-weight: 600;
}

.message-time {
  color: #999;
}

.message-content {
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
}

.message-item.owner .message-content {
  background-color: #667eea;
  color: white;
}

.message-item.mover .message-content {
  background-color: #f0f0f0;
  color: #333;
}

.message-form {
  padding: 12px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.message-form .form-group {
  flex: 1;
  margin-bottom: 0;
}

.message-form .form-actions {
  display: flex;
  gap: 12px;
  margin-top: 0;
}

.footer-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 16px;
  background-color: white;
  border-top: 1px solid #e0e0e0;
  z-index: 1000;
}

.btn-green {
  background-color: #28a745;
  color: white;
}

.btn-green:hover {
  background-color: #218838;
}

.btn-block {
  width: 100%;
}
</style>
