<script setup lang="ts">
import PageBanner from '@/components/PageBanner.vue'
import PageHeading from '@/components/PageHeading.vue'

const columns = [
  {
    name: '掘金',
    desc: '前端领域关注数 Top 1，4W+ 关注。',
    link: 'https://juejin.cn/user/712139234359182/posts',
  },
  {
    name: 'GitHub',
    desc: 'GitHub 中国区 Top 30。',
    link: 'https://wangchujiang.com/github-rank/users.china.html',
  },
  {
    name: 'SegmentFault',
    desc: 'Segmentfault Top Writer。',
    link: 'https://segmentfault.com/u/yayu',
  },
  {
    name: '知识星球社群',
    desc: '「低调务实优秀中国好青年」，已运营 4 周年。',
    link: 'https://www.yuque.com/yayu/nice-people/xou8qr',
  },
]
</script>

<template>
  <PageBanner
    title="平台专栏"
    subtitle="一个人走得快，一群人走得远"
    from="#0891b2"
    to="#2563eb"
  />

  <div class="px-4 py-6 md:px-10">
    <PageHeading title="我的平台" description="在这里可以找到我。" />

    <ul class="grid gap-4 md:grid-cols-2">
      <li v-for="col in columns" :key="col.name">
        <a
          :href="col.link"
          target="_blank"
          rel="noopener noreferrer"
          class="card-base group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <h3
            class="text-base font-bold text-[var(--title)] transition group-hover:text-[var(--hilight-color)]"
          >
            {{ col.name }}
          </h3>
          <p class="mt-2 text-sm leading-6 text-50">{{ col.desc }}</p>
        </a>
      </li>
    </ul>
  </div>
</template>
