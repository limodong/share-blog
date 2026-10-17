import type { Category, ContentStatus } from '../types'

/** 站点名称 */
export const SITE_NAME = '李末动的博客'
/** 站点描述 */
export const SITE_DESC = '李末动的技术博客，不止有技术，还有生活'
/** 展示端默认分页大小 */
export const PAGE_SIZE = 20
/** 后台默认分页大小 */
export const ADMIN_PAGE_SIZE = 10

/** 「全部」伪分类的 slug */
export const CATEGORY_ALL = 'all'

/** 博客分类（对应展示端 /blog 页顶部的分类标签） */
export const CATEGORIES: Category[] = [
  { slug: CATEGORY_ALL, name: '全部' },
  { slug: 'javascript', name: 'JavaScript 系列' },
  { slug: 'nanobanana', name: 'Nano Banana 系列' },
  { slug: 'news', name: '前端资讯' },
  { slug: 'svelte', name: 'Svelte 系列' },
  { slug: 'solid.js', name: 'Solid.js 系列' },
  { slug: 'ai', name: 'AI 相关' },
  { slug: 'next.js', name: 'Next.js 系列' },
  { slug: 'react', name: 'React 系列' },
  { slug: 'grow', name: '李末动答读者问' },
  { slug: 'vuepress', name: 'VuePress 系列' },
  { slug: 'typescript', name: 'Typescript 系列' },
  { slug: 'interview', name: '面试系列' },
  { slug: 'es6', name: 'ES6 系列' },
  { slug: 'underscore', name: 'Underscore 系列' },
  { slug: 'uncategory', name: '单篇' },
]

/**
 * 不含「全部」的真实分类列表（静态快照）。
 *
 * 分类已改为后端维护，这里保留仅作离线 / 接口不可用时的兜底参考，
 * 运行时的分类清单请走 `categoryApi.list()`。
 */
export const REAL_CATEGORIES: Category[] = CATEGORIES.filter(
  (item) => item.slug !== CATEGORY_ALL,
)

/** 内容状态文案 */
export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  published: '已发布',
  draft: '草稿',
}

/**
 * 运行时分类注册表。
 *
 * 分类已改为后端维护（`blog_category` 表），但 `getCategoryName()` 是同步函数、
 * 被列表 / 预览等渲染路径直接调用，没法 await。这里用 `categoryApi.list()` 的结果
 * 覆盖注册表，让后台新增的分类也能解析出中文名；未同步（或接口不可用）时回退到
 * 上面的静态 `CATEGORIES`。
 */
const runtimeCategories: Category[] = []

/** 用接口返回的分类覆盖运行时注册表（由 categoryApi 调用） */
export function registerCategories(list: Category[]): void {
  if (!list.length) return
  runtimeCategories.splice(0, runtimeCategories.length, ...list)
}

/** 根据 slug 取分类名：优先后端分类，其次静态分类，最后回退 slug 本身 */
export function getCategoryName(slug: string): string {
  const hit =
    runtimeCategories.find((item) => item.slug === slug) ??
    CATEGORIES.find((item) => item.slug === slug)
  return hit?.name ?? slug
}
