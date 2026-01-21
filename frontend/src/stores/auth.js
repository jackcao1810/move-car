import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')
  const userRole = ref(localStorage.getItem('userRole') || '')

  const login = async (username, password) => {
    try {
      const response = await api.post('/auth/login', { username, password })
      user.value = response.user
      token.value = response.token
      userRole.value = response.user.role
      localStorage.setItem('token', response.token)
      localStorage.setItem('userRole', response.user.role)
      return true
    } catch (error) {
      throw error
    }
  }

  const getMe = async () => {
    try {
      const response = await api.get('/auth/me')
      user.value = response
      return response
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    user.value = null
    token.value = ''
    userRole.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
  }

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await api.post('/auth/change-password', { old_password: oldPassword, new_password: newPassword })
      return true
    } catch (error) {
      throw error
    }
  }

  return {
    user,
    token,
    userRole,
    login,
    getMe,
    logout,
    changePassword
  }
})
