<script setup lang="ts">
import { ref } from 'vue'
import { moments } from '@/data/moments'
import PageBanner from '@/components/PageBanner.vue'
import MomentCard from '@/components/MomentCard.vue'

/** 每页展示的动态条数 */
const PAGE_SIZE = 10
const visibleCount = ref(PAGE_SIZE)

const hasMore = () => visibleCount.value < moments.length

function loadMore() {
  visibleCount.value += PAGE_SIZE
}
</script>

<template>
  <PageBanner
    title="朋友圈"
    subtitle="不止有技术，还有生活"
    from="#3b3eff"
    to="#9d5cff"
  />

  <div class="px-4 md:px-10">
    <MomentCard
      v-for="moment in moments.slice(0, visibleCount)"
      :key="moment.id"
      :moment="moment"
    />

    <div v-if="hasMore()" class="py-8 text-center">
      <button
        type="button"
        class="rounded-lg bg-[var(--btn-plain-bg)] px-6 py-2 text-sm text-[var(--hilight-color)] transition hover:opacity-80"
        @click="loadMore"
      >
        查看更多
      </button>
    </div>
    <p v-else class="py-8 text-center text-sm text-[var(--text-secondary)]">
      —— 已经到底啦 ——
    </p>
  </div>
</template>
