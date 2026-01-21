<template>
  <div class="dashboard-page">
    <div class="dashboard-header">
      <h1>欢迎，{{ authStore.user?.name }}</h1>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="$router.push('/owner/settings')">设置</button>
        <button class="btn btn-danger" @click="handleLogout">退出登录</button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total_qrcodes }}</div>
        <div class="stat-label">总二维码数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.active_qrcodes }}</div>
        <div class="stat-label">启用二维码</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.today_requests }}</div>
        <div class="stat-label">今日请求</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.pending_requests }}</div>
        <div class="stat-label">待处理请求</div>
      </div>
    </div>

    <div class="card">
      <h3>快速导航</h3>
      <div class="quick-nav">
        <button class="btn btn-primary" @click="$router.push('/owner/qrcodes')">
          管理二维码
        </button>
        <button class="btn btn-success" @click="$router.push('/owner/requests')">
          挪车请求
        </button>
      </div>
    </div>

    <div class="card">
      <h3>最近请求</h3>
      <div v-if="recentRequests.length === 0" class="empty-state">
        暂无最近请求
      </div>
      <table v-else>
        <thead>
          <tr>
            <th>车位名称</th>
            <th>挪车人</th>
            <th>联系电话</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="request in recentRequests" :key="request.id">
            <td>{{ request.qrcode_name }}</td>
            <td>匿名用户</td>
            <td>{{ request.mover_phone || '未提供' }}</td>
            <td>
              <span :class="`status-${request.status}`">
                {{ request.status === 'pending' ? '待处理' : '已完成' }}
              </span>
            </td>
            <td>
              <button class="btn btn-primary" @click="$router.push(`/owner/requests/${request.request_id}`)">
                查看详情
              </button>
            </td>
          </tr>
        </tbody>
      </table>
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
  total_qrcodes: 0,
  active_qrcodes: 0,
  today_requests: 0,
  pending_requests: 0
})
const recentRequests = ref([])
const error = ref('')

const loadData = async () => {
  try {
    if (!authStore.user) {
      await authStore.getMe()
    }
    const response = await api.get('/owner/dashboard')
    stats.value = response.stats
    recentRequests.value = response.recent_requests
  } catch (err) {
    error.value = err.error || '加载数据失败'
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard-page {
  padding: 20px;
  max-width: 1200px;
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

.quick-nav {
  display: flex;
  gap: 12px;
}

.empty-state {
  padding: 20px;
  text-align: center;
  color: #666;
}
</style>
