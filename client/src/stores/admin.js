import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getAdminMe, adminLogin, adminLogout } from '@/api/admin'

//管理员状态管理
export const useAdminStore = defineStore('admin', () => {
  const username = ref('')
  const dialogVisible = ref(false)

  //启动时查一次登录状态
  async function init() {
    try {
      const data = await getAdminMe()
      username.value = data.username
    } catch {
      username.value = ''
    }
  }

  async function login(payload) {
    const data = await adminLogin(payload)
    if (data.deviceToken) {
      localStorage.setItem('adminDeviceToken', data.deviceToken)
    }
    username.value = data.username
    dialogVisible.value = false
  }

  async function logout() {
    await adminLogout()
    localStorage.removeItem('adminDeviceToken')
    username.value = ''
  }

  function openDialog() {
    dialogVisible.value = true
  }

  return { username, dialogVisible, init, login, logout, openDialog }
})