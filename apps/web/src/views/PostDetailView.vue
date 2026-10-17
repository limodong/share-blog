<script setup lang="ts">
/**
 * 文章详情页（/blog/post/:id）
 *
 * 正文渲染复用 ArticleBody（与后台同一份排版样式 article.css）。
 * 浏览量与「上一篇 / 下一篇」都基于已有数据，不额外新增接口。
 */
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { postApi } from '@blog/shared'
import type { Post } from '@blog/shared'
import { useBlogStore } from '@/stores/blog'
import ArticleBody from '@/components/ArticleBody.vue'

const route = useRoute()
const blog = useBlogStore()
const { allPosts, categories } = storeToRefs(blog)

const post = ref<Post | null>(null)
const loading = ref(false)
const error = ref('')

/** 分类 slug → 展示名（走接口数据，后台改过分类名后这里同步；未匹配到则回退 slug） */
const categoryName = computed(() => {
  const slug = post.value?.category
  if (!slug) return '未分类'
  return categories.value.find((c) => c.slug === slug)?.name ?? slug
})

/** 中文日期：2026 年 01 月 08 日 */
const prettyDate = computed(() => {
  const parts = (post.value?.date ?? '').split('-')
  if (parts.length < 3) return post.value?.date ?? ''
  return `${parts[0]} 年 ${parts[1]} 月 ${parts[2]} 日`
})

/** 上一篇（更新）/ 下一篇（更旧）—— 取自列表 store，列表按发布日期倒序 */
const neighbors = computed(() => {
  const list = allPosts.value
  const index = list.findIndex((p) => p.id === post.value?.id)
  if (index < 0) return { newer: null as Post | null, older: null as Post | null }
  return {
    newer: list[index - 1] ?? null,
    older: list[index + 1] ?? null,
  }
})

async function load(rawId: unknown): Promise<void> {
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    post.value = null
    error.value = '文章地址不正确'
    return
  }

  loading.value = true
  error.value = ''
  post.value = null
  try {
    const detail = await postApi.get(id)
    post.value = detail
    // 详情页标题用文章标题更合适（路由 afterEach 只能给到通用标题）
    document.title = detail.title ? `${detail.title} | 李末动的博客` : '李末动的博客'
  } catch (e) {
    error.value = e instanceof Error ? e.message : '文章加载失败'
  } finally {
    loading.value = false
  }
}

watch(() => route.params.id, load, { immediate: true })

onMounted(() => {
  // 只为「上一篇 / 下一篇」与分类名准备数据，store 已加载过时不会重复请求
  blog.fetchPosts()
  blog.fetchCategories()
})
</script>

<template>
  <div class="px-4 py-6 md:px-10">
    <!-- 返回 -->
    <RouterLink
      to="/blog"
      class="mb-5 inline-flex items-center text-sm text-[var(--text-secondary)] transition hover:text-[var(--hilight-color)]"
    >
      ← 返回文章列表
    </RouterLink>

    <!-- 加载中 -->
    <p v-if="loading" class="py-16 text-center text-sm text-[var(--text-secondary)]">加载中…</p>

    <!-- 加载失败 / 不存在 -->
    <div v-else-if="error" class="py-16 text-center text-sm text-[var(--text-secondary)]">
      <p>{{ error }}</p>
      <p class="mt-3">
        <button type="button" class="underline" @click="load(route.params.id)">重试</button>
        <RouterLink to="/blog" class="ml-4 underline">返回文章列表</RouterLink>
      </p>
    </div>

    <template v-else-if="post">
      <!-- 文章头 -->
      <header class="border-b border-[var(--content-border)] pb-5">
        <h1 class="text-2xl font-bold leading-snug text-[var(--title)] md:text-3xl">
          {{ post.title }}
        </h1>
        <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-secondary)]">
          <span>{{ prettyDate }}</span>
          <span>·</span>
          <!-- 历史数据里 category 可能为空，此时只展示文案不做跳转 -->
          <RouterLink
            v-if="post.category"
            :to="`/blog/${post.category}`"
            class="transition hover:text-[var(--hilight-color)]"
          >
            {{ categoryName }}
          </RouterLink>
          <span v-else>{{ categoryName }}</span>
          <span>·</span>
          <span>{{ post.views ?? 0 }} 次阅读</span>
        </div>
      </header>

      <!-- 正文 -->
      <article class="card-base mt-6 p-4 md:p-8">
        <ArticleBody :html="post.content" />
      </article>

      <!-- 上一篇 / 下一篇 -->
      <nav v-if="neighbors.newer || neighbors.older" class="mt-6 grid gap-3 md:grid-cols-2">
        <RouterLink
          v-if="neighbors.newer"
          :to="`/blog/post/${neighbors.newer.id}`"
          class="card-base group p-4 transition hover:bg-[var(--btn-plain-bg)]"
        >
          <span class="text-xs text-[var(--text-secondary)]">上一篇</span>
          <span class="mt-1 block truncate text-sm text-75 group-hover:text-[var(--hilight-color)]">
            {{ neighbors.newer.title }}
          </span>
        </RouterLink>
        <!-- 占位，保证「下一篇」始终落在右侧列 -->
        <div v-else class="hidden md:block" />

        <RouterLink
          v-if="neighbors.older"
          :to="`/blog/post/${neighbors.older.id}`"
          class="card-base group p-4 transition hover:bg-[var(--btn-plain-bg)] md:text-right"
        >
          <span class="text-xs text-[var(--text-secondary)]">下一篇</span>
          <span class="mt-1 block truncate text-sm text-75 group-hover:text-[var(--hilight-color)]">
            {{ neighbors.older.title }}
          </span>
        </RouterLink>
      </nav>
    </template>
  </div>
</template>
