<script setup lang="ts">
import PageBanner from '@/components/PageBanner.vue'
import PageHeading from '@/components/PageHeading.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <PageBanner
    title="打赏赞助"
    subtitle="你的支持是我持续创作的动力"
    from="#db2777"
    to="#f97316"
  />

  <div class="px-4 py-6 md:px-10">
    <PageHeading title="请我喝一杯咖啡" description="感谢每一位支持者 ❤️" />

    <div class="flex flex-wrap gap-6">
      <button
        type="button"
        class="card-base cursor-zoom-in p-4 text-center transition hover:shadow-lg"
        @click="ui.openPreview('/qrcode.svg')"
      >
        <img src="/qrcode.svg" alt="微信赞赏码" class="h-44 w-44" width="176" height="176" />
        <p class="mt-3 text-sm text-[var(--text-secondary)]">微信赞赏</p>
      </button>

      <div class="card-base max-w-md flex-1 p-5">
        <h3 class="text-base font-bold text-[var(--title)]">赞助者名单</h3>
        <p class="mt-2 text-sm leading-6 text-50">
          感谢所有赞助过本博客的同学，你们的支持让这些文字得以持续更新。
        </p>
        <p class="mt-3 text-sm text-[var(--text-secondary)]">
          如果你觉得这里的内容对你有帮助，欢迎请我喝一杯咖啡 ☕
        </p>
      </div>
    </div>
  </div>
</template>
