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

/** 不含「全部」的真实分类列表，后台管理使用 */
export const REAL_CATEGORIES: Category[] = CATEGORIES.filter(
  (item) => item.slug !== CATEGORY_ALL,
)

/** 内容状态文案 */
export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  published: '已发布',
  draft: '草稿',
}

/** 根据 slug 取分类名 */
export function getCategoryName(slug: string): string {
  return CATEGORIES.find((item) => item.slug === slug)?.name ?? slug
}
