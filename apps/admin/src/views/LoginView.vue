<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { SITE_NAME } from '@blog/shared'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const loading = ref(false)
const form = reactive({
  username: 'admin',
  password: 'admin123',
})

async function handleSubmit(): Promise<void> {
  if (!form.username || !form.password) {
    message.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  try {
    await auth.login(form.username, form.password)
    message.success('登录成功')
    const redirect = route.query.redirect as string | undefined
    router.replace(redirect ?? '/dashboard')
  } catch (error) {
    message.error(error instanceof Error ? error.message : '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <span class="brand-mark">李</span>
        <div>
          <h1 class="brand-title">{{ SITE_NAME }}</h1>
          <p class="brand-subtitle">管理后台</p>
        </div>
      </div>

      <a-form layout="vertical" :model="form" @finish="handleSubmit">
        <a-form-item label="用户名" name="username">
          <a-input v-model:value="form.username" size="large" placeholder="请输入用户名">
            <template #prefix><user-outlined /></template>
          </a-input>
        </a-form-item>

        <a-form-item label="密码" name="password">
          <a-input-password
            v-model:value="form.password"
            size="large"
            placeholder="请输入密码"
            @press-enter="handleSubmit"
          >
            <template #prefix><lock-outlined /></template>
          </a-input-password>
        </a-form-item>

        <a-button
          type="primary"
          size="large"
          block
          :loading="loading"
          html-type="submit"
          style="margin-top: 8px"
        >
          登录
        </a-button>
      </a-form>

      <p class="login-tip">演示账号：admin / admin123</p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #eef4f1 0%, #e3ecf7 100%);
}

.login-card {
  width: 380px;
  padding: 32px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #2f7d5c;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.brand-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.brand-subtitle {
  margin: 2px 0 0;
  color: rgba(0, 0, 0, 0.45);
  font-size: 13px;
}

.login-tip {
  margin: 20px 0 0;
  color: rgba(0, 0, 0, 0.45);
  font-size: 13px;
  text-align: center;
}
</style>
