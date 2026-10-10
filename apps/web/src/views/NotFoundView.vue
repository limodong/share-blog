<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
    <h2 class="text-6xl font-bold text-[var(--hilight-color)]">404</h2>
    <p class="mt-4 text-lg text-[var(--title)]">页面未找到。</p>
    <p class="mt-2 text-sm text-[var(--text-secondary)]">
      检查 URL 或尝试返回首页。
    </p>
    <RouterLink
      to="/"
      class="mt-6 rounded-lg bg-[var(--primary)] px-6 py-2 text-sm text-white transition hover:opacity-90"
    >
      返回首页
    </RouterLink>
  </div>
</template>
