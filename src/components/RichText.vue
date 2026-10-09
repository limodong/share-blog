<script setup lang="ts">
import { computed } from 'vue'

/**
 * 轻量富文本渲染：支持
 *  - **加粗**
 *  - [文本](链接)
 *  - 换行
 * 仅用于展示站点自身数据，不涉及外部输入。
 */
const props = defineProps<{ text: string }>()

interface Segment {
  type: 'text' | 'bold' | 'link' | 'br'
  value: string
  href?: string
}

const segments = computed<Segment[]>(() => {
  const result: Segment[] = []
  // 依次匹配 链接 / 加粗 / 换行
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\n/g
  let last = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(props.text)) !== null) {
    if (match.index > last) {
      result.push({ type: 'text', value: props.text.slice(last, match.index) })
    }
    if (match[1] && match[2]) {
      result.push({ type: 'link', value: match[1], href: match[2] })
    } else if (match[3]) {
      result.push({ type: 'bold', value: match[3] })
    } else {
      result.push({ type: 'br', value: '\n' })
    }
    last = match.index + match[0].length
  }

  if (last < props.text.length) {
    result.push({ type: 'text', value: props.text.slice(last) })
  }
  return result
})
</script>

<template>
  <p class="index-desc whitespace-pre-wrap text-[var(--text)]">
    <template v-for="(seg, i) in segments" :key="i">
      <br v-if="seg.type === 'br'" />
      <strong v-else-if="seg.type === 'bold'" class="font-bold text-[var(--title)]">
        {{ seg.value }}
      </strong>
      <a
        v-else-if="seg.type === 'link'"
        :href="seg.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ seg.value }}
      </a>
      <span v-else>{{ seg.value }}</span>
    </template>
  </p>
</template>
