<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AppstoreOutlined,
  DashboardOutlined,
  FileTextOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
} from '@ant-design/icons-vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const collapsed = ref(false)

const menuItems = [
  { key: 'dashboard', label: '仪表盘', path: '/dashboard', icon: DashboardOutlined },
  { key: 'posts', label: '文章管理', path: '/posts', icon: FileTextOutlined },
  { key: 'moments', label: '动态管理', path: '/moments', icon: MessageOutlined },
  { key: 'categories', label: '分类管理', path: '/categories', icon: AppstoreOutlined },
]

const selectedKeys = computed(() => [String(route.meta.activeMenu ?? route.name ?? '')])
const currentTitle = computed(() => (route.meta.title as string | undefined) ?? '')
/** 二级页面（如新增/编辑文章）的父级面包屑 */
const parentCrumb = computed(
  () => (route.meta.parent as { title: string; path: string } | undefined) ?? null,
)

function handleMenuClick({ key }: { key: string | number }): void {
  const target = menuItems.find((item) => item.key === key)
  if (target) router.push(target.path)
}

function openSite(): void {
  window.open(import.meta.env.VITE_SITE_URL ?? 'http://localhost:5173', '_blank')
}

async function handleLogout(): Promise<void> {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <a-layout class="admin-layout">
    <a-layout-sider
      v-model:collapsed="collapsed"
      theme="dark"
      :width="220"
      collapsible
      :trigger="null"
    >
      <div class="logo">
        <span class="logo-mark">李</span>
        <span v-show="!collapsed" class="logo-text">博客管理后台</span>
      </div>
      <a-menu
        theme="dark"
        mode="inline"
        :selected-keys="selectedKeys"
        @click="handleMenuClick"
      >
        <a-menu-item v-for="item in menuItems" :key="item.key">
          <template #icon>
            <component :is="item.icon" />
          </template>
          <span>{{ item.label }}</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <a-layout>
      <a-layout-header class="admin-header">
        <div class="header-left">
          <menu-unfold-outlined v-if="collapsed" class="trigger" @click="collapsed = false" />
          <menu-fold-outlined v-else class="trigger" @click="collapsed = true" />
          <a-breadcrumb>
            <a-breadcrumb-item>首页</a-breadcrumb-item>
            <a-breadcrumb-item v-if="parentCrumb">
              <router-link :to="parentCrumb.path">{{ parentCrumb.title }}</router-link>
            </a-breadcrumb-item>
            <a-breadcrumb-item>{{ currentTitle }}</a-breadcrumb-item>
          </a-breadcrumb>
        </div>

        <div class="header-right">
          <a-dropdown>
            <a class="user-entry" @click.prevent>
              <a-avatar size="small" style="background-color: #2f7d5c">
                {{ auth.nickname.slice(0, 1) }}
              </a-avatar>
              <span class="user-name">{{ auth.nickname }}</span>
            </a>
            <template #overlay>
              <a-menu>
                <a-menu-item key="site" @click="openSite">访问前台</a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout" @click="handleLogout">退出登录</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <a-layout-content class="admin-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 64px;
  padding: 0 20px;
  overflow: hidden;
  white-space: nowrap;
}

.logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 8px;
  background: #2f7d5c;
  color: #fff;
  font-weight: 600;
}

.logo-text {
  color: rgba(255, 255, 255, 0.92);
  font-size: 15px;
  font-weight: 600;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.trigger {
  font-size: 18px;
  cursor: pointer;
  transition: color 0.2s;
}

.trigger:hover {
  color: #2f7d5c;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-entry {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: rgba(0, 0, 0, 0.88);
}

.user-name {
  font-size: 14px;
}

.admin-content {
  margin: 20px 24px 24px;
}
</style>
