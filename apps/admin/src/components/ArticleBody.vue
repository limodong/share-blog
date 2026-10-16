<script setup lang="ts">
/**
 * 文章正文渲染（后台侧薄壳）
 *
 * - 排版样式统一来自 @blog/shared 的 article.css，所以外层必须带 `blog-article` 类，
 *   祖先节点还需带 `blog-theme`（提供博客主题变量）
 * - 渲染前用 DOMPurify 做白名单清洗：正文 HTML 会直出到页面上，必须防 XSS
 * - 渲染后按需做代码块高亮（wangEditor 存下来的 HTML 不含高亮 span）
 *
 * 展示端（apps/web）将来会有一份 props 契约完全一致的兄弟组件，
 * 两边的差异只在于「由谁提供主题变量」。
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import { isRichTextEmpty } from '@blog/shared'
import { highlightCodeBlocks } from '@/utils/codeHighlight'
// 正文排版样式（与展示端共用同一份，见 packages/shared/src/styles/article.css）
import '@blog/shared/styles/article.css'

const props = withDefaults(
  defineProps<{
    /** 正文 HTML */
    html?: string
    /** 正文为空时的占位文案 */
    placeholder?: string
  }>(),
  { html: '', placeholder: '暂无正文内容' },
)

/* ------------------------------ 清洗 ------------------------------ */

/**
 * 清洗配置说明：
 * - 保留内联 `style`（富文本的 字号/颜色/行高/对齐 全靠它），但禁掉 <style> 标签
 * - 禁掉表单类与嵌入类标签，正文里用不到，留着只会成为钓鱼面
 * - `on*` 事件属性由 DOMPurify 默认剔除，无需额外声明
 */
const SANITIZE_CONFIG = {
  FORBID_TAGS: [
    'style',
    'script',
    'form',
    'button',
    'textarea',
    'select',
    'option',
    'iframe',
    'object',
    'embed',
    'link',
    'meta',
    'base',
  ],
} as const

const safeHtml = computed(() => DOMPurify.sanitize(props.html ?? '', SANITIZE_CONFIG))

const isEmpty = computed(() => isRichTextEmpty(props.html))

/* ---------------------------- 代码块高亮 ---------------------------- */

const rootRef = ref<HTMLElement | null>(null)

async function refresh(): Promise<void> {
  await nextTick()
  highlightCodeBlocks(rootRef.value)
}

watch(safeHtml, refresh)
onMounted(refresh)
</script>

<template>
  <div class="article-render">
    <div ref="rootRef" class="blog-article" v-html="isEmpty ? '' : safeHtml" />
    <p v-if="isEmpty" class="blog-article__empty">{{ placeholder }}</p>
  </div>
</template>

<style scoped>
.article-render {
  min-width: 0;
}
</style>
