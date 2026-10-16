<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { NavItem } from '@blog/shared'
import AppIcon from './AppIcon.vue'
import ThemeToggle from './ThemeToggle.vue'

const route = useRoute()

const navItems: NavItem[] = [
  { path: '/', label: '朋友圈', icon: 'home', shortLabel: '首页' },
  { path: '/blog', label: '技术文章', icon: 'order', shortLabel: '文章' },
  { path: '/grow', label: '个人成长', icon: 'life', shortLabel: '成长' },
]

/** 判断导航是否处于激活态（/blog/xxx 也算 /blog 激活） */
function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}

const currentPath = computed(() => route.path)
</script>

<template>
  <aside class="hidden min-w-64 bg-[var(--side-bg)] md:block" aria-label="站点导航">
    <!-- Logo + 主题切换 -->
    <div class="mb-5 flex items-center justify-between px-8">
      <RouterLink to="/" class="flex flex-row items-center justify-start py-4">
        <img src="/avatar.png" alt="李末动的头像" class="h-8 w-8 rounded-full" width="32" height="32" />
        <h1 class="ml-2 text-lg text-[var(--title)]">李末动的博客</h1>
      </RouterLink>
      <ThemeToggle />
    </div>

    <!-- 主导航 -->
    <ul class="mb-5 border-b border-solid border-b-[var(--side-border)] px-8 pb-5">
      <li v-for="item in navItems" :key="item.path">
        <RouterLink :to="item.path"
          class="mb-2 flex flex-row items-center justify-start rounded-xl px-4 py-3 transition" :class="isActive(item.path)
          ? 'bg-[var(--primary)] text-white'
          : 'text-[var(--text)] hover:bg-[var(--btn-plain-bg)]'
        ">
          <AppIcon :name="item.icon" :size="17" />
          <span class="ml-3 text-sm">{{ item.label }}</span>
        </RouterLink>
      </li>
    </ul>
  </aside>
</template>
