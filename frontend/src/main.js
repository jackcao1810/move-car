import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import App from './App.vue'

import Login from './views/Login.vue'
import Dashboard from './views/owner/Dashboard.vue'
import Qrcodes from './views/owner/Qrcodes.vue'
import Requests from './views/owner/Requests.vue'
import RequestDetail from './views/owner/RequestDetail.vue'
import Settings from './views/owner/Settings.vue'
import AdminDashboard from './views/admin/Dashboard.vue'
import Move from './views/mover/Move.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/owner/dashboard', component: Dashboard, meta: { requiresAuth: true, role: 'owner' } },
  { path: '/owner/qrcodes', component: Qrcodes, meta: { requiresAuth: true, role: 'owner' } },
  { path: '/owner/requests', component: Requests, meta: { requiresAuth: true, role: 'owner' } },
  { path: '/owner/requests/:requestId', component: RequestDetail, meta: { requiresAuth: true, role: 'owner' } },
  { path: '/owner/settings', component: Settings, meta: { requiresAuth: true, role: 'owner' } },
  { path: '/admin/dashboard', component: AdminDashboard, meta: { requiresAuth: true, role: 'admin' } },
  { path: '/move/:codeId', component: Move },
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')

  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  if (to.meta.role === 'admin' && userRole !== 'admin') {
    next('/login')
    return
  }

  if ((to.path === '/login' || to.path === '/') && token) {
    const redirectPath = userRole === 'admin' ? '/admin/dashboard' : '/owner/dashboard'
    next(redirectPath)
    return
  }

  next()
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.mount('#app')
