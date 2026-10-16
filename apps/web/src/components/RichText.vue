<script setup lang="ts">
import { computed } from 'vue'

/**
 * 轻量富文本渲染：支持
 *  - **加粗**
 *  - [文本](链接) —— 仅取显示文本，不渲染为可点击链接
 *  - 换行
 * 仅用于展示站点自身数据，不涉及外部输入。
 */
const props = defineProps<{ text: string }>()

interface Segment {
  type: 'text' | 'bold' | 'br'
  value: string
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
    if (match[1]) {
      // 链接语法降级为纯文本，仅保留显示文案
      result.push({ type: 'text', value: match[1] })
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
      <span v-else>{{ seg.value }}</span>
    </template>
  </p>
</template>
