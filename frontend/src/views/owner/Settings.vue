<template>
  <div class="settings-page">
    <div class="page-header">
      <h1>设置</h1>
      <button class="btn btn-secondary" @click="$router.push('/owner/dashboard')">返回仪表盘</button>
    </div>

    <div class="settings-section">
      <h2>个人资料</h2>
      <div class="card">
        <div v-if="authStore.user" class="profile-info">
          <div class="info-item">
            <label>用户名</label>
            <span>{{ authStore.user.username }}</span>
          </div>
          <div class="info-item">
            <label>姓名</label>
            <span>{{ authStore.user.name }}</span>
          </div>
          <div class="info-item">
            <label>邮箱</label>
            <span>{{ authStore.user.email || '未设置' }}</span>
          </div>
          <div class="info-item">
            <label>手机号</label>
            <span>{{ authStore.user.phone || '未设置' }}</span>
          </div>
        </div>
        <p class="note">如需修改个人资料，请联系管理员</p>
      </div>
    </div>

    <div class="settings-section">
      <h2>修改密码</h2>
      <div class="card">
        <form @submit.prevent="changePassword">
          <div v-if="passwordError" class="alert alert-error">{{ passwordError }}</div>
          <div v-if="passwordSuccess" class="alert alert-success">{{ passwordSuccess }}</div>
          
          <div class="form-group">
            <label for="oldPassword">当前密码</label>
            <input
              id="oldPassword"
              v-model="passwordForm.oldPassword"
              type="password"
              placeholder="请输入当前密码"
            />
          </div>

          <div class="form-group">
            <label for="newPassword">新密码</label>
            <input
              id="newPassword"
              v-model="passwordForm.newPassword"
              type="password"
              placeholder="请输入新密码（至少6位）"
            />
          </div>

          <div class="form-group">
            <label for="confirmPassword">确认新密码</label>
            <input
              id="confirmPassword"
              v-model="passwordForm.confirmPassword"
              type="password"
              placeholder="请再次输入新密码"
            />
          </div>

          <button type="submit" class="btn btn-primary" :disabled="passwordLoading">
            {{ passwordLoading ? '修改中...' : '修改密码' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import api from '../../api'

const authStore = useAuthStore()

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordError = ref('')
const passwordSuccess = ref('')
const passwordLoading = ref(false)

const changePassword = async () => {
  passwordError.value = ''
  passwordSuccess.value = ''

  if (passwordForm.value.newPassword.length < 6) {
    passwordError.value = '新密码至少6位'
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = '两次输入的密码不一致'
    return
  }

  passwordLoading.value = true

  try {
    await authStore.changePassword(
      passwordForm.value.oldPassword,
      passwordForm.value.newPassword
    )
    passwordSuccess.value = '密码修改成功'
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
    setTimeout(() => {
      passwordSuccess.value = ''
    }, 3000)
  } catch (err) {
    passwordError.value = err.error || '修改密码失败'
  } finally {
    passwordLoading.value = false
  }
}
</script>

<style scoped>
.settings-page {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.settings-section {
  margin-bottom: 32px;
}

.settings-section h2 {
  margin-bottom: 16px;
  font-size: 20px;
}

.profile-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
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

.note {
  margin-top: 16px;
  color: #666;
  font-size: 14px;
}
</style>
