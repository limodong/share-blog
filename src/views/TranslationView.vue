<script setup lang="ts">
import PageBanner from '@/components/PageBanner.vue'
import PageHeading from '@/components/PageHeading.vue'

const docs = [
  {
    name: 'TypeScript 中文文档',
    desc: '国内 TypeScript 的中文文档都太落后了，我自己翻译了官方文档。',
    link: 'http://ts.yayujs.com',
  },
  {
    name: 'Svelte 中文文档',
    desc: '既然国内没人翻译，那就由我来翻译吧！',
    link: 'https://svelte.yayujs.com/',
  },
  {
    name: 'Solid.js 中文文档',
    desc: '我觉得 Solid.js 是非常好的框架，可惜在国内不火，但不影响我的喜欢！',
    link: 'https://solid.yayujs.com/',
  },
]
</script>

<template>
  <PageBanner
    title="文档翻译"
    subtitle="做一点微小的贡献"
    from="#f59e0b"
    to="#ef4444"
  />

  <div class="px-4 py-6 md:px-10">
    <PageHeading title="官方文档中文翻译" description="三份主流框架与语言的中文文档。" />

    <div class="grid gap-4 md:grid-cols-3">
      <a
        v-for="doc in docs"
        :key="doc.name"
        :href="doc.link"
        target="_blank"
        rel="noopener noreferrer"
        class="card-base group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <h3
          class="text-base font-bold text-[var(--title)] transition group-hover:text-[var(--hilight-color)]"
        >
          {{ doc.name }}
        </h3>
        <p class="mt-2 flex-1 text-sm leading-6 text-50">{{ doc.desc }}</p>
        <span class="mt-4 text-xs text-[var(--hilight-color)]">前往阅读 →</span>
      </a>
    </div>
  </div>
</template>
