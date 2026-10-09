<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import FooterNav from './FooterNav.vue'
import ImageModal from './ImageModal.vue'

const route = useRoute()

/** 站点标题 + 描述，用于 SEO */
const title = computed(() => {
  const t = route.meta.title as string | undefined
  return t ? `${t} | 李末动的博客` : '李末动的博客'
})
</script>

<template>
  <div class="flex min-h-screen bg-[var(--page-bg)] text-[var(--text)]">
    <AppSidebar />

    <!-- 内容区 -->
    <main class="w-full flex-1 bg-[var(--content-bg)] pb-24 md:pb-20">
      <slot />
    </main>
  </div>

  <FooterNav />

  <footer class="footer bg-[var(--page-bg)] py-4 text-center text-sm text-[#7e85ad]">
    <a href="https://beian.miit.gov.cn/#/Integrated/index" target="_blank" rel="noopener">
      浙ICP备2021039563号-1
    </a>
    <span class="mx-2">·</span>
    <span>{{ title }}</span>
  </footer>

  <ImageModal />
</template>
