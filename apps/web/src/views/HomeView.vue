<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { momentApi } from '@blog/shared'
import type { Moment } from '@blog/shared'
import PageBanner from '@/components/PageBanner.vue'
import MomentCard from '@/components/MomentCard.vue'

/** 每页展示的动态条数 */
const PAGE_SIZE = 10
const visibleCount = ref(PAGE_SIZE)

const moments = ref<Moment[]>([])
const loading = ref(true)
const error = ref('')

async function fetchMoments(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    moments.value = await momentApi.all()
  } catch (e) {
    error.value = e instanceof Error ? e.message : '动态加载失败'
    moments.value = []
  } finally {
    loading.value = false
  }
}

const visibleMoments = computed(() => moments.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < moments.value.length)

function loadMore() {
  visibleCount.value += PAGE_SIZE
}

onMounted(fetchMoments)
</script>

<template>
  <PageBanner
    title="朋友圈"
    subtitle="不止有技术，还有生活"
    from="#3b3eff"
    to="#9d5cff"
  />

  <div class="px-4 md:px-10">
    <p v-if="loading" class="py-16 text-center text-sm text-[var(--text-secondary)]">
      加载中…
    </p>

    <p v-else-if="error" class="py-16 text-center text-sm text-[var(--text-secondary)]">
      {{ error }}
      <button type="button" class="ml-2 underline" @click="fetchMoments">重试</button>
    </p>

    <template v-else>
      <MomentCard
        v-for="moment in visibleMoments"
        :key="moment.id"
        :moment="moment"
      />

      <div v-if="hasMore" class="py-8 text-center">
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
    </template>
  </div>
</template>
