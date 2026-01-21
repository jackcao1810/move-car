<template>
  <div class="request-detail-page">
    <div class="page-header">
      <button class="btn btn-secondary" @click="$router.back()">
        ← 返回
      </button>
      <h1>请求详情</h1>
      <div class="header-actions">
        <button 
          v-if="request.status === 'pending'"
          class="btn btn-success"
          @click="markAsCompleted"
        >
          标记为已完成
        </button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="request.id">
      <div class="card">
        <h3>请求信息</h3>
        <div class="info-grid">
          <div class="info-item">
            <label>车位名称</label>
            <span>{{ request.qrcode_name }}</span>
           </div>
           <div class="info-item">
             <label>挪车人</label>
             <span>匿名用户</span>
           </div>
           <div class="info-item">
             <label>联系电话</label>
             <span>{{ request.mover_phone || '未提供' }}</span>
           </div>
          <div class="info-item">
            <label>状态</label>
            <span :class="`status-badge status-${request.status}`">
              {{ request.status === 'pending' ? '待处理' : '已完成' }}
            </span>
          </div>
          <div class="info-item">
            <label>请求时间</label>
            <span>{{ formatDate(request.created_at) }}</span>
          </div>
          <div class="info-item">
            <label>请求ID</label>
            <span>{{ request.request_id }}</span>
          </div>
        </div>
        <div v-if="request.message" class="original-message">
          <label>留言</label>
          <p>{{ request.message }}</p>
        </div>
      </div>

      <div class="card messages-card">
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
                {{ message.sender_type === 'owner' ? '车主（我）' : '挪车人' }}
              </span>
              <span class="message-time">{{ formatTime(message.created_at) }}</span>
            </div>
            <div class="message-content">
              {{ message.content }}
            </div>
          </div>
        </div>

        <form @submit.prevent="sendMessage" class="message-form">
          <div v-if="messageError" class="alert alert-error">{{ messageError }}</div>
          <div class="form-group">
            <textarea
              v-model="newMessage"
              placeholder="请输入回复消息..."
              rows="3"
            ></textarea>
          </div>
          <button type="submit" class="btn btn-primary" :disabled="!newMessage.trim() || sending">
            {{ sending ? '发送中...' : '发送消息' }}
          </button>
        </form>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>请求不存在</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../api'

const route = useRoute()

const request = ref({})
const messages = ref([])
const loading = ref(true)
const error = ref('')

const newMessage = ref('')
const sending = ref(false)
const messageError = ref('')

let refreshInterval = null

const loadData = async (silent = false) => {
  if (!silent) {
    loading.value = true
  }
  // 如果是静默更新，不清除错误，避免闪烁
  if (!silent) {
    error.value = ''
  }

  try {
    const response = await api.get(`/owner/requests/${route.params.requestId}`)

    request.value = response
    messages.value = response.messages || []
  } catch (err) {
    // 只有在非静默模式下显示错误，或者如果是静默模式但之前没有数据时才显示
    if (!silent || !request.value.id) {
      error.value = err.error || '加载请求详情失败'
    } else {
      console.error('后台更新失败:', err)
    }
  } finally {
    if (!silent) {
      loading.value = false
    }
  }
}

const sendMessage = async () => {
  messageError.value = ''
  sending.value = true

  try {
    await api.post(`/owner/requests/${route.params.requestId}/messages`, {
      content: newMessage.value.trim()
    })
    newMessage.value = ''
    await loadData(true)
  } catch (err) {
    messageError.value = err.error || '发送消息失败'
  } finally {
    sending.value = false
  }
}

const markAsCompleted = async () => {
  if (!confirm('确定将此请求标记为已完成吗？')) return

  try {
    await api.put(`/owner/requests/${route.params.requestId}/status`, {
      status: 'completed'
    })
    await loadData(true)
  } catch (err) {
    error.value = err.error || '更新状态失败'
  }
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatTime = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

onMounted(() => {
  loadData()
  refreshInterval = setInterval(() => loadData(true), 5000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.request-detail-page {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-item label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.info-item span {
  font-weight: 500;
}

.original-message {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.original-message label {
  font-size: 12px;
  color: #666;
  display: block;
  margin-bottom: 8px;
}

.original-message p {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 4px;
  margin: 0;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-pending {
  background-color: #fff3cd;
  color: #856404;
}

.status-completed {
  background-color: #d4edda;
  color: #155724;
}

.messages-card {
  margin-top: 20px;
}

.empty-messages {
  padding: 40px;
  text-align: center;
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
  background-color: #007bff;
  color: white;
}

.message-item.mover .message-content {
  background-color: #f0f0f0;
  color: #333;
}

.message-form {
  border-top: 1px solid #eee;
  padding-top: 16px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}
</style>
