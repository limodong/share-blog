<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import type { IconName } from '@blog/shared'

const items: { path: string; label: string; icon: IconName }[] = [
  { path: '/', label: '首页', icon: 'home' },
  { path: '/blog', label: '文章', icon: 'order' },
  { path: '/course', label: '课程', icon: 'vip' },
  { path: '/grow', label: '成长', icon: 'life' },
  { path: '/follow', label: '关注', icon: 'people' },
  { path: '/sponsors', label: 'Sponsor', icon: 'heart' },
]
</script>

<template>
  <nav
    class="footer-nav fixed bottom-0 z-50 flex w-full items-center justify-around bg-white p-2 text-sm md:hidden dark:bg-[var(--side-bg)]"
    aria-label="移动端导航"
  >
    <RouterLink
      v-for="item in items"
      :key="item.path"
      :to="item.path"
      class="flex flex-col items-center justify-center"
      :class="
        item.path === $route.path ||
        (item.path !== '/' && $route.path.startsWith(item.path))
          ? 'text-[var(--hilight-color)] dark:text-[#fff]'
          : 'text-[var(--text-secondary)]'
      "
    >
      <AppIcon :name="item.icon" class="mb-1" :size="18" />
      <span>{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>
