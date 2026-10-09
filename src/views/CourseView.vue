<script setup lang="ts">
import PageBanner from '@/components/PageBanner.vue'
import PageHeading from '@/components/PageHeading.vue'

const courses = [
  {
    name: '前端开发者的破局之路',
    desc: '认知升级、AI 学习、技术成长、前端面试、高效学习、职场工作、习惯养成、精力管理共 8 大篇章，100+ 篇精华主题，70W 字原创内容。',
    tag: '知识星球 · 持续更新',
    link: 'https://www.yuque.com/yayu/nice-people/xou8qr',
  },
  {
    name: '《Astro 实战指南》',
    desc: '从零到一掌握 Astro 的内容驱动开发范式，构建高性能的静态站点。',
    tag: '掘金小册',
    link: 'https://juejin.cn/book/7452253924608147467',
  },
  {
    name: '《Svelte 开发指南》',
    desc: '系统讲解 Svelte 的响应式原理、组件设计与工程化实践。',
    tag: '掘金小册',
    link: 'https://s.juejin.cn/ds/iUurdrae/',
  },
  {
    name: '《Next.js 开发指南》',
    desc: '覆盖路由、数据获取、渲染策略与部署上线的全流程指南。',
    tag: '掘金小册',
    link: 'https://s.juejin.cn/ds/iSUtCkkL/',
  },
]
</script>

<template>
  <PageBanner
    title="付费课程"
    subtitle="授人以鱼不如授人以渔"
    from="#7c3aed"
    to="#c026d3"
  />

  <div class="px-4 py-6 md:px-10">
    <PageHeading
      title="我的课程与小册"
      description="用一年时间，实现十倍成长。"
    />

    <div class="grid gap-4 md:grid-cols-2">
      <a
        v-for="course in courses"
        :key="course.name"
        :href="course.link"
        target="_blank"
        rel="noopener noreferrer"
        class="card-base group block p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <span
          class="inline-block rounded-md bg-[var(--btn-plain-bg)] px-2 py-1 text-xs text-[var(--hilight-color)]"
        >
          {{ course.tag }}
        </span>
        <h3
          class="mt-3 text-base font-bold text-[var(--title)] transition group-hover:text-[var(--hilight-color)]"
        >
          {{ course.name }}
        </h3>
        <p class="mt-2 text-sm leading-6 text-50">{{ course.desc }}</p>
      </a>
    </div>
  </div>
</template>
