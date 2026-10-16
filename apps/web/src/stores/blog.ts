import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { postApi } from '@blog/shared'
import type { Post, PostGroup } from '@blog/shared'

/** 每页加载的文章数量（用于「查看更多」分页） */
const PAGE_SIZE = 20

export const useBlogStore = defineStore('blog', () => {
  /** 全量文章（来自接口） */
  const allPosts = ref<Post[]>([])
  /** 加载状态 */
  const loading = ref(false)
  /** 加载错误信息 */
  const error = ref('')
  /** 当前选中的分类 slug */
  const activeCategory = ref('all')
  /** 当前已展示的文章条数 */
  const visibleCount = ref(PAGE_SIZE)

  let loaded = false

  /** 拉取全量文章（首次调用时请求一次） */
  async function fetchPosts(force = false): Promise<void> {
    if (loaded && !force) return
    loading.value = true
    error.value = ''
    try {
      allPosts.value = await postApi.all({ status: 'published' })
      loaded = true
    } catch (e) {
      error.value = e instanceof Error ? e.message : '文章加载失败'
      allPosts.value = []
    } finally {
      loading.value = false
    }
  }

  /** 按分类过滤后的文章 */
  const filteredPosts = computed<Post[]>(() => {
    if (activeCategory.value === 'all') return allPosts.value
    return allPosts.value.filter((p) => p.category === activeCategory.value)
  })

  /** 当前页面展示的文章 */
  const visiblePosts = computed<Post[]>(() =>
    filteredPosts.value.slice(0, visibleCount.value),
  )

  /** 是否还有更多文章可加载 */
  const hasMore = computed(() => visibleCount.value < filteredPosts.value.length)

  /** 按年份分组（倒序），用于时间轴渲染 */
  const groupedPosts = computed<PostGroup[]>(() => {
    const map = new Map<string, Post[]>()
    for (const post of visiblePosts.value) {
      const year = post.date.slice(0, 4)
      if (!map.has(year)) map.set(year, [])
      map.get(year)!.push(post)
    }
    return [...map.entries()]
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([year, items]) => ({
        year,
        posts: items.sort((a, b) => b.date.localeCompare(a.date)),
      }))
  })

  /** 切换分类 */
  function setCategory(slug: string) {
    activeCategory.value = slug
    visibleCount.value = PAGE_SIZE
  }

  /** 加载更多 */
  function loadMore() {
    visibleCount.value += PAGE_SIZE
  }

  return {
    allPosts,
    loading,
    error,
    activeCategory,
    visibleCount,
    filteredPosts,
    visiblePosts,
    hasMore,
    groupedPosts,
    fetchPosts,
    setCategory,
    loadMore,
  }
})
