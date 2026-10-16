<script setup lang="ts">
/**
 * 文章实时预览面板
 *
 * 还原「博客端文章详情页」的样子：
 *  - 外层挂 `.blog-theme` 提供博客主题变量，配合共享的 article.css 还原排版
 *  - 设备宽度：PC（博客正文栏宽）/ 移动
 *  - 主题：亮色 / 暗色（博客本身有暗色主题）
 *
 * 内容做了防抖：正文里可能内联了大量 base64 图片，
 * 每敲一个键就整段重排会明显卡顿。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { getCategoryName } from '@blog/shared'
import ArticleBody from '@/components/ArticleBody.vue'

const props = withDefaults(
  defineProps<{
    title?: string
    /** 发布日期，格式 YYYY-MM-DD */
    date?: string
    /** 分类 slug */
    category?: string
    views?: number
    /** 摘要，留空则不展示导语 */
    summary?: string
    /** 正文 HTML */
    content?: string
    /** 防抖时长（毫秒） */
    delay?: number
  }>(),
  {
    title: '',
    date: '',
    category: '',
    views: 0,
    summary: '',
    content: '',
    delay: 200,
  },
)

/* --------------------------- 实时内容（防抖） --------------------------- */

const rendered = ref(props.content ?? '')
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.content,
  (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      rendered.value = value ?? ''
    }, props.delay)
  },
)

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

/* ------------------------------ 预览设置 ------------------------------ */

const device = ref<'pc' | 'mobile'>('pc')
const theme = ref<'light' | 'dark'>('light')

const categoryName = computed(() => (props.category ? getCategoryName(props.category) : ''))
const showPlaceholderTitle = computed(() => !props.title?.trim())
</script>

<template>
  <div class="preview blog-theme" :data-blog-theme="theme">
    <!-- 预览工具条 -->
    <div class="preview__bar">
      <a-radio-group v-model:value="device" size="small" button-style="solid">
        <a-radio-button value="pc">PC</a-radio-button>
        <a-radio-button value="mobile">移动</a-radio-button>
      </a-radio-group>

      <span class="preview__spacer" />

      <a-radio-group v-model:value="theme" size="small" button-style="solid">
        <a-radio-button value="light">亮色</a-radio-button>
        <a-radio-button value="dark">暗色</a-radio-button>
      </a-radio-group>
    </div>

    <!-- 预览舞台：模拟博客页面底色 + 内容卡片 -->
    <div class="preview__stage">
      <div class="preview__paper" :class="`is-${device}`">
        <h1 class="preview__title" :class="{ 'is-placeholder': showPlaceholderTitle }">
          {{ title.trim() || '请输入文章标题…' }}
        </h1>

        <div v-if="date || categoryName || views" class="preview__meta">
          <span v-if="date">{{ date }}</span>
          <span v-if="categoryName">{{ categoryName }}</span>
          <span v-if="views">{{ views }} 阅读</span>
        </div>

        <p v-if="summary?.trim()" class="preview__summary">{{ summary }}</p>

        <div class="preview__divider" />

        <ArticleBody :html="rendered" placeholder="开始撰写正文后，这里会实时显示博客端的排版效果" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
}

/* ------------------------------ 工具条 ------------------------------ */

.preview__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.preview__spacer {
  flex: 1;
}

/* ------------------------------ 舞台 ------------------------------ */

.preview__stage {
  flex: 1 1 auto;
  min-height: 0;
  padding: 20px;
  overflow-y: auto;
  background: var(--page-bg);
  transition: background-color 0.2s ease;
}

.preview__paper {
  max-width: 780px;
  margin: 0 auto;
  padding: 32px;
  background: var(--content-bg);
  border: 1px solid var(--content-border);
  border-radius: 12px;
  transition:
    max-width 0.2s ease,
    background-color 0.2s ease;
}

.preview__paper.is-mobile {
  max-width: 375px;
  padding: 20px;
}

/* ------------------------------ 详情页头部 ------------------------------ */

.preview__title {
  margin: 0 0 12px;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--title);
}

.preview__title.is-placeholder {
  color: var(--text-secondary);
}

.preview__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 18px;
  font-size: 13px;
  color: var(--text-secondary);
}

.preview__summary {
  margin: 0 0 20px;
  padding: 10px 14px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text);
  background: var(--btn-plain-bg);
  border-radius: 8px;
}

.preview__divider {
  height: 1px;
  margin-bottom: 20px;
  background: var(--article-border);
}
</style>
