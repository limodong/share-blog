<script setup lang="ts">
import PageBanner from '@/components/PageBanner.vue'
import PageHeading from '@/components/PageHeading.vue'

const articles = [
  { title: '如何保持高效学习', count: 6, link: 'https://www.yuque.com/yayu/blog/grow' },
  { title: '如何做职业规划', count: 5, link: 'https://www.yuque.com/yayu/blog/grow' },
  { title: '如何摆脱内耗', count: 4, link: 'https://www.yuque.com/yayu/blog/grow' },
  { title: '如何管理时间与精力', count: 5, link: 'https://www.yuque.com/yayu/blog/grow' },
  { title: '如何建立知识管理系统', count: 3, link: 'https://www.yuque.com/yayu/blog/grow' },
  { title: '如何提升技术深度', count: 4, link: 'https://www.yuque.com/yayu/blog/grow' },
]
</script>

<template>
  <PageBanner
    title="个人成长"
    subtitle="内省中认识自己，生活中认识世界"
    from="#0ea5e9"
    to="#22c55e"
  />

  <div class="px-4 py-6 md:px-10">
    <PageHeading
      title="李末动答读者问"
      description="共 21 篇，总计 8.2W 字 —— 关于认知、行动、生活与职场。"
    />

    <ul class="space-y-3">
      <li v-for="item in articles" :key="item.title">
        <a
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
          class="card-base group flex items-center justify-between p-4 transition hover:bg-[var(--btn-plain-bg)]"
        >
          <span class="text-75 transition group-hover:text-[var(--hilight-color)]">
            {{ item.title }}
          </span>
          <span class="text-xs text-[var(--text-secondary)]">{{ item.count }} 篇</span>
        </a>
      </li>
    </ul>
  </div>
</template>
