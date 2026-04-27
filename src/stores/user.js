import { defineStore } from 'pinia'
import { login, getUserInfo as fetchUserInfo, logout } from '@/api/user'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null,
    permissions: []
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userName: (state) => state.userInfo?.username || '',
    userRole: (state) => state.userInfo?.role || ''
  },

  actions: {
    async login(loginForm) {
      try {
        const res = await login(loginForm)
        this.token = res.data.token
        localStorage.setItem('token', res.data.token)
        await this.getUserInfo()
        return res
      } catch (error) {
        throw error
      }
    },

    async getUserInfo() {
      try {
        const res = await fetchUserInfo()
        this.userInfo = res.data
        this.permissions = res.data.permissions || []
        return res
      } catch (error) {
        this.logout()
        throw error
      }
    },

    async logout() {
      try {
        await logout()
      } finally {
        this.token = ''
        this.userInfo = null
        this.permissions = []
        localStorage.removeItem('token')
      }
    },

    hasPermission(permission) {
      return this.permissions.includes(permission) || this.userRole === 'admin'
    }
  }
})
