import type { PageResult, Post, PostGroup } from '../types'

/** 数字补零 */
export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/**
 * 格式化日期
 * @param input 日期字符串或 Date
 * @param pattern 支持 YYYY / MM / DD / HH / mm / ss
 */
export function formatDate(input: string | Date, pattern = 'YYYY-MM-DD'): string {
  const date = typeof input === 'string' ? new Date(input.replace(/-/g, '/')) : input
  if (Number.isNaN(date.getTime())) return ''

  const map: Record<string, string> = {
    YYYY: String(date.getFullYear()),
    MM: pad2(date.getMonth() + 1),
    DD: pad2(date.getDate()),
    HH: pad2(date.getHours()),
    mm: pad2(date.getMinutes()),
    ss: pad2(date.getSeconds()),
  }

  return pattern.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => map[token] ?? token)
}

/** 取日期字符串中的年份 */
export function getYear(date: string): string {
  return date.slice(0, 4)
}

/** 按日期倒序排列（不改动原数组） */
export function sortByDateDesc<T extends { date: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date))
}

/** 按年份分组并按日期倒序（用于时间轴渲染） */
export function groupPostsByYear(posts: Post[]): PostGroup[] {
  const map = new Map<string, Post[]>()
  for (const post of posts) {
    const year = getYear(post.date)
    if (!map.has(year)) map.set(year, [])
    map.get(year)!.push(post)
  }

  return [...map.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, items]) => ({ year, posts: sortByDateDesc(items) }))
}

/** 内存分页 */
export function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  const safePage = Math.max(1, page)
  const start = (safePage - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    page: safePage,
    pageSize,
  }
}

/** 生成下一个自增 id */
export function nextId(list: Array<{ id: number }>): number {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

/** 轻量唯一 id（时间戳 + 随机数） */
export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

/** 深拷贝（结构化数据，够用即可） */
export function clone<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value)) as T
}
