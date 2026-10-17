<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { SITE_DESC } from '@blog/shared'
import { useBlogStore } from '@/stores/blog'
import PageBanner from '@/components/PageBanner.vue'
import PostTimeline from '@/components/PostTimeline.vue'

const route = useRoute()
const blog = useBlogStore()
const {
  activeCategory,
  allPosts,
  categories,
  categoryTabs,
  groupedPosts,
  hasMore,
  filteredPosts,
  loading,
  error,
} = storeToRefs(blog)

/** 支持 /blog/:slug 直接定位到某个分类 */
watch(
  () => route.params.slug,
  (slug) => {
    blog.setCategory((slug as string) || 'all')
  },
  { immediate: true },
)

const currentName = computed(
  () => categoryTabs.value.find((c) => c.slug === activeCategory.value)?.name ?? '全部',
)

/** 页头副标题：系列数与文章数都来自接口，避免写死文案与数据对不上 */
const subtitle = computed(() =>
  categories.value.length
    ? `${categories.value.length} 个系列 · ${allPosts.value.length} 篇原创技术文章`
    : SITE_DESC,
)

onMounted(() => {
  blog.fetchPosts()
  blog.fetchCategories()
})
</script>

<template>
  <PageBanner
    title="技术文章"
    :subtitle="subtitle"
    from="#2b48ff"
    to="#6a4cff"
  />

  <div class="px-4 py-6 md:px-10">
    <!-- 分类标签（来自接口，后台增删分类后这里同步变化） -->
    <ul
      class="mb-6 flex flex-row flex-wrap items-center justify-start gap-4 border-b border-b-[var(--content-border)] pb-5"
    >
      <li v-for="cat in categoryTabs" :key="cat.slug" class="flex">
        <RouterLink
          :to="cat.slug === 'all' ? '/blog' : `/blog/${cat.slug}`"
          class="cursor-pointer rounded-md px-3 py-2 text-center text-sm transition"
          :class="
            activeCategory === cat.slug
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--btn-plain-bg)] text-[var(--text)] hover:opacity-80'
          "
        >
          {{ cat.name }}
        </RouterLink>
      </li>
    </ul>

    <!-- 加载中 -->
    <p v-if="loading" class="py-16 text-center text-sm text-[var(--text-secondary)]">
      加载中…
    </p>

    <!-- 加载失败 -->
    <p v-else-if="error" class="py-16 text-center text-sm text-[var(--text-secondary)]">
      {{ error }}
      <button type="button" class="ml-2 underline" @click="blog.fetchPosts(true)">重试</button>
    </p>

    <!-- 时间轴 -->
    <PostTimeline v-else-if="filteredPosts.length" :groups="groupedPosts" />

    <p v-else class="py-16 text-center text-sm text-[var(--text-secondary)]">
      「{{ currentName }}」下暂无文章
    </p>

    <div v-if="!loading && hasMore" class="py-8 text-center">
      <button
        type="button"
        class="rounded-lg bg-[var(--btn-plain-bg)] px-6 py-2 text-sm text-[var(--hilight-color)] transition hover:opacity-80"
        @click="blog.loadMore()"
      >
        加载更多
      </button>
    </div>
  </div>
</template>
