<template>
  <div class="requests-page">
    <div class="page-header">
      <div class="header-left">
        <h1>挪车请求</h1>
        <button class="btn btn-secondary" @click="$router.push('/owner/dashboard')">返回仪表盘</button>
      </div>
      <div class="filter-buttons">
        <button 
          :class="`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`"
          @click="filter = 'all'"
        >
          全部
        </button>
        <button 
          :class="`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`"
          @click="filter = 'pending'"
        >
          待处理
        </button>
        <button 
          :class="`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`"
          @click="filter = 'completed'"
        >
          已完成
        </button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="filteredRequests.length === 0" class="empty-state">
      <p>暂无挪车请求</p>
    </div>

    <div v-else class="requests-list">
      <div 
        v-for="request in filteredRequests" 
        :key="request.id" 
        class="request-card"
        @click="$router.push(`/owner/requests/${request.request_id}`)"
      >
        <div class="request-header">
          <h3>{{ request.qrcode_name }}</h3>
          <span :class="`status-badge status-${request.status}`">
            {{ request.status === 'pending' ? '待处理' : '已完成' }}
          </span>
        </div>

        <div class="request-info">
          <p><strong>挪车人：</strong>匿名用户</p>
          <p><strong>联系电话：</strong>{{ request.mover_phone || '未提供' }}</p>
          <p><strong>时间：</strong>{{ formatDate(request.created_at) }}</p>
        </div>

        <div v-if="request.last_message" class="last-message">
          <p><strong>最新消息：</strong>{{ request.last_message.content }}</p>
          <small>{{ formatTime(request.last_message.created_at) }} · {{ request.last_message.sender_type === 'owner' ? '车主' : '挪车人' }}</small>
        </div>

        <div class="request-footer">
          <span class="request-id">请求ID：{{ request.request_id }}</span>
          <button class="btn btn-primary btn-sm">查看详情</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import api from '../../api'

const requests = ref([])
const loading = ref(true)
const error = ref('')
const filter = ref('all')

const filteredRequests = computed(() => {
  if (filter.value === 'all') {
    return requests.value
  }
  return requests.value.filter(r => r.status === filter.value)
})

const loadRequests = async () => {
  loading.value = true
  error.value = ''

  try {
    const params = filter.value !== 'all' ? { status: filter.value } : {}
    requests.value = await api.get('/owner/requests', { params })
  } catch (err) {
    error.value = err.error || '加载请求列表失败'
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatTime = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

watch(filter, () => {
  loadRequests()
})

onMounted(() => {
  loadRequests()
})
</script>

<style scoped>
.requests-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-buttons {
  display: flex;
  gap: 8px;
}

.requests-list {
  display: grid;
  gap: 16px;
}

.request-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.request-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.request-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.request-header h3 {
  margin: 0;
  font-size: 18px;
}

.status-badge {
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

.request-info p {
  margin: 6px 0;
  font-size: 14px;
  color: #666;
}

.last-message {
  background-color: #f8f9fa;
  padding: 12px;
  border-radius: 4px;
  margin: 12px 0;
}

.last-message p {
  margin: 0 0 4px 0;
  font-size: 14px;
}

.last-message small {
  color: #666;
  font-size: 12px;
}

.request-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.request-id {
  font-size: 12px;
  color: #999;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}
</style>
