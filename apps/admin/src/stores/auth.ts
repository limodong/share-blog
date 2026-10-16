import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@blog/shared'
import type { AdminUser } from '@blog/shared'

const TOKEN_KEY = 'blog_admin_token'
const USER_KEY = 'blog_admin_user'

function readUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AdminUser) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AdminUser | null>(readUser())
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) ?? '')

  const isLoggedIn = computed(() => Boolean(token.value))
  const nickname = computed(() => user.value?.nickname ?? '未登录')

  /** 登录 */
  async function login(username: string, password: string): Promise<AdminUser> {
    const result = await authApi.login(username, password)
    user.value = result
    token.value = result.token ?? ''
    localStorage.setItem(TOKEN_KEY, token.value)
    localStorage.setItem(USER_KEY, JSON.stringify(result))
    return result
  }

  /** 仅清理本地登录状态，不调后端接口（token 已失效时使用） */
  function clear(): void {
    user.value = null
    token.value = ''
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  /**
   * 退出登录。
   *
   * 先清理本地状态，再尝试通知后端注销 token：
   * 即使用户 token 已过期或网络异常，本地也必须登出，
   * 否则用户会卡在「点了退出但还是登录态」的状态。
   */
  async function logout(): Promise<void> {
    try {
      if (token.value) await authApi.logout()
    } catch {
      /* 后端注销失败不影响本地登出 */
    } finally {
      clear()
    }
  }

  /** 校验本地 token 是否仍然有效，并刷新用户信息 */
  async function refresh(): Promise<boolean> {
    if (!token.value) return false
    try {
      const current = await authApi.me()
      // me 接口不返回 token，保留本地已有的
      user.value = { ...current, token: token.value }
      localStorage.setItem(USER_KEY, JSON.stringify(user.value))
      return true
    } catch {
      await logout()
      return false
    }
  }

  return { user, token, isLoggedIn, nickname, login, logout, clear, refresh }
})
