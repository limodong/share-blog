<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { NavItem } from '@/types'
import { platformStats } from '@/data/posts'
import AppIcon from './AppIcon.vue'
import ThemeToggle from './ThemeToggle.vue'

const route = useRoute()

const navItems: NavItem[] = [
  { path: '/', label: '朋友圈', icon: 'home', shortLabel: '首页' },
  { path: '/blog', label: '技术文章', icon: 'order', shortLabel: '文章' },
  { path: '/course', label: '付费课程', icon: 'vip', shortLabel: '课程' },
  { path: '/grow', label: '个人成长', icon: 'life', shortLabel: '成长' },
  { path: '/translation', label: '文档翻译', icon: 'translate', shortLabel: '翻译' },
  { path: '/follow', label: '平台专栏', icon: 'people', shortLabel: '关注' },
  { path: '/sponsors', label: '打赏赞助', icon: 'heart', shortLabel: 'Sponsor' },
]

/** 判断导航是否处于激活态（/blog/xxx 也算 /blog 激活） */
function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}

const currentPath = computed(() => route.path)
</script>

<template>
  <aside
    class="hidden min-w-64 bg-[var(--side-bg)] md:block"
    aria-label="站点导航"
  >
    <!-- Logo + 主题切换 -->
    <div class="mb-5 flex items-center justify-between px-8">
      <RouterLink to="/" class="flex flex-row items-center justify-start py-4">
        <img
          src="/avatar.svg"
          alt="李末动的头像"
          class="h-8 w-8 rounded-full"
          width="32"
          height="32"
        />
        <h1 class="ml-2 text-lg text-[var(--title)]">李末动的博客</h1>
      </RouterLink>
      <ThemeToggle />
    </div>

    <!-- 主导航 -->
    <ul class="mb-5 border-b border-solid border-b-[var(--side-border)] px-8 pb-5">
      <li v-for="item in navItems" :key="item.path">
        <RouterLink
          :to="item.path"
          class="mb-2 flex flex-row items-center justify-start rounded-xl px-4 py-3 transition"
          :class="
            isActive(item.path)
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text)] hover:bg-[var(--btn-plain-bg)]'
          "
        >
          <AppIcon :name="item.icon" :size="17" />
          <span class="ml-3 text-sm">{{ item.label }}</span>
        </RouterLink>
      </li>
    </ul>

    <!-- 关于我 -->
    <section class="px-8">
      <div class="mb-4 text-sm text-[#9098a7]">关于我</div>
      <div
        v-for="stat in platformStats"
        :key="stat.label"
        class="mb-2 flex items-center"
      >
        <AppIcon
          :name="stat.icon"
          :size="14"
          class="text-[var(--side-about-icon)]"
        />
        <a
          v-if="stat.link"
          :href="stat.link"
          target="_blank"
          rel="noopener"
          class="ml-2 text-sm text-[var(--side-about-text)] transition hover:text-[var(--hilight-color)]"
        >
          {{ stat.label }}
        </a>
        <span v-else class="ml-2 text-sm text-[var(--side-about-text)]">
          {{ stat.label }}
        </span>
      </div>
    </section>

    <!-- 二维码 -->
    <img
      src="/qrcode.svg"
      alt="公众号二维码"
      class="mx-auto mt-6 h-32 w-32 rounded-md border-4 border-white opacity-85"
      width="128"
      height="128"
    />
  </aside>
</template>
