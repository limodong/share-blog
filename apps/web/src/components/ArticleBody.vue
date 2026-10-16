<script setup lang="ts">
/**
 * 文章正文渲染（展示端薄壳）
 *
 * - 排版样式统一来自 @blog/shared 的 article.css，所以外层必须带 `blog-article` 类，
 *   祖先节点还需提供博客主题变量（`.blog-theme`）
 * - 渲染前用 DOMPurify 做白名单清洗：正文 HTML 会直出到页面上，必须防 XSS
 * - 渲染后按需做代码块高亮（wangEditor 存下来的 HTML 不含高亮 span）
 *
 * 与后台的 `apps/admin/src/components/ArticleBody.vue` props 契约完全一致，
 * 差异只在于「由谁提供主题变量」：后台靠外部容器，展示端由组件自己读取主题 store。
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import DOMPurify from 'dompurify'
import { isRichTextEmpty } from '@blog/shared'
import { useThemeStore } from '@/stores/theme'
import { useUiStore } from '@/stores/ui'
import { highlightCodeBlocks } from '@/utils/codeHighlight'
// 正文排版样式（与后台共用同一份，见 packages/shared/src/styles/article.css）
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

const theme = useThemeStore()
const { isDark } = storeToRefs(theme)
const ui = useUiStore()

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
}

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

/* ---------------------------- 图片点击放大 ---------------------------- */

/** 事件委托：正文是 v-html 直出的，只能在容器上监听 */
function onContentClick(event: MouseEvent) {
  const target = event.target as HTMLImageElement | null
  if (!target || target.tagName !== 'IMG') return
  const src = target.currentSrc || target.src
  if (src) ui.openPreview(src)
}
</script>

<template>
  <div class="article-render blog-theme" :data-blog-theme="isDark ? 'dark' : 'light'">
    <div
      ref="rootRef"
      class="blog-article"
      v-html="isEmpty ? '' : safeHtml"
      @click="onContentClick"
    />
    <p v-if="isEmpty" class="blog-article__empty">{{ placeholder }}</p>
  </div>
</template>

<style scoped>
.article-render {
  min-width: 0;
}

/* 正文里的图片可点击放大（与朋友圈配图一致） */
.article-render :deep(.blog-article img) {
  cursor: zoom-in;
}
</style>
