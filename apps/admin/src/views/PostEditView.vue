<script setup lang="ts">
/**
 * 文章新增 / 编辑页（独立路由，非弹窗）
 *
 * - 左侧主区域：标题 + 编辑 / 分屏 / 预览 三态视图
 *   分屏时左编辑器右实时预览，中缝可拖拽调宽；窄屏自动退回编辑态
 * - 右侧侧栏：发布设置（状态 / 日期 / 分类 / 阅读量）与引用链接、摘要
 * - 支持 Ctrl/Cmd + S 保存，离开前对未保存修改做二次确认
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { categoryApi, isRichTextEmpty, postApi, richTextToPlainText } from '@blog/shared'
import type { Category, ContentStatus } from '@blog/shared'
import RichTextEditor from '@/components/RichTextEditor.vue'
import PostPreview from '@/components/PostPreview.vue'

const route = useRoute()
const router = useRouter()

/** 路由参数里的文章 id，缺省视为新增 */
const editingId = computed<number | null>(() => {
  const raw = route.params.id
  if (raw === undefined || raw === null || raw === '') return null
  const id = Number(raw)
  return Number.isFinite(id) ? id : null
})
const isEdit = computed(() => editingId.value !== null)

const loading = ref(false)
const submitting = ref(false)
const notFound = ref(false)

/** 分类列表（来自接口） */
const categories = ref<Category[]>([])

const form = reactive({
  title: '',
  date: dayjs() as Dayjs,
  category: '',
  content: '',
  summary: '',
  status: 'published' as ContentStatus,
  views: 0,
})

/* ---------------------- 分类加载 ---------------------- */

async function loadCategories(): Promise<void> {
  try {
    categories.value = await categoryApi.real()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '分类加载失败')
    categories.value = []
  }
  // 新增文章时，默认选中第一个分类
  if (!form.category && categories.value.length) {
    form.category = categories.value[0].slug
  }
}

/* ---------------------- 预览视图 ---------------------- */

/** 主区域视图模式：仅编辑 / 左右分屏 / 仅预览 */
type ViewMode = 'edit' | 'split' | 'preview'

const viewMode = ref<ViewMode>('split')

/** 分屏时预览区占的宽度比例 */
const previewRatio = ref(0.5)
const MIN_RATIO = 0.25
const MAX_RATIO = 0.75
/** 中缝拖拽条宽度，需与 CSS 中 .edit-splitter 的 width 保持一致 */
const SPLITTER_WIDTH = 12

/** 窄屏放不下左右分屏，直接禁用「分屏」并退回编辑态 */
const isNarrow = ref(false)
const narrowQuery = window.matchMedia('(max-width: 1200px)')

const panesRef = ref<HTMLElement | null>(null)

/** 分屏时用 flex-grow 比例分配宽度，这样中缝宽度会被自动扣除 */
const editorPaneStyle = computed(() =>
  viewMode.value === 'split'
    ? { flexGrow: String(1 - previewRatio.value), flexBasis: '0%' }
    : {},
)

const previewPaneStyle = computed(() =>
  viewMode.value === 'split'
    ? { flexGrow: String(previewRatio.value), flexBasis: '0%' }
    : {},
)

let resizing = false

function handleResizeMove(event: MouseEvent): void {
  const panes = panesRef.value
  if (!resizing || !panes) return

  const rect = panes.getBoundingClientRect()
  const usable = rect.width - SPLITTER_WIDTH
  if (usable <= 0) return

  // 光标落在中缝中心，减掉半个中缝宽度即为编辑区实际宽度
  const editorWidth = event.clientX - rect.left - SPLITTER_WIDTH / 2
  const ratio = 1 - editorWidth / usable
  previewRatio.value = Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio))
}

function stopResize(): void {
  resizing = false
  window.removeEventListener('mousemove', handleResizeMove)
  window.removeEventListener('mouseup', stopResize)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

function startResize(event: MouseEvent): void {
  if (viewMode.value !== 'split') return
  event.preventDefault()
  resizing = true
  window.addEventListener('mousemove', handleResizeMove)
  window.addEventListener('mouseup', stopResize)
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
}

function applyNarrow(matches: boolean): void {
  isNarrow.value = matches
  if (matches && viewMode.value === 'split') viewMode.value = 'edit'
}

function handleNarrowQueryChange(event: MediaQueryListEvent): void {
  applyNarrow(event.matches)
}

/* ---------------------- 未保存修改检测 ---------------------- */

function signature(): string {
  return JSON.stringify({
    title: form.title,
    date: form.date.format('YYYY-MM-DD'),
    category: form.category,
    // 编辑器初始化会写入 `<p><br></p>` 之类的空占位，这里归一化，避免误判为「已修改」
    content: isRichTextEmpty(form.content) ? '' : form.content,
    summary: form.summary,
    status: form.status,
    views: Number(form.views) || 0,
  })
}

const snapshot = ref('')

/**
 * 编辑器同步窗口。
 *
 * wangEditor 在 setHtml 之后，会把自己解析过的 HTML 通过 v-model 回写一次
 * （标签归一化、补 <br> 等），此时 form.content 与刚读到的原文并不一致，
 * 会被误判成「已修改」。这里在加载完成后开一个短暂窗口，
 * 等编辑器回写稳定下来再重新取快照。
 */
const editorSyncing = ref(false)
let syncTimer: ReturnType<typeof setTimeout> | undefined
const EDITOR_SYNC_DELAY = 150

const dirty = computed(
  () => !editorSyncing.value && snapshot.value !== '' && snapshot.value !== signature(),
)

function takeSnapshot(): void {
  snapshot.value = signature()
}

function scheduleEditorSync(): void {
  editorSyncing.value = true
  if (syncTimer) clearTimeout(syncTimer)
  syncTimer = setTimeout(() => {
    syncTimer = undefined
    takeSnapshot()
    editorSyncing.value = false
  }, EDITOR_SYNC_DELAY)
}

watch(
  () => form.content,
  () => {
    // 窗口内的每一次回写都顺延，直到编辑器不再变化为止
    if (editorSyncing.value) scheduleEditorSync()
  },
)

/* ---------------------- 数据加载 / 保存 ---------------------- */

/** 摘要留空时，用正文纯文本兜底（与输入框占位提示一致） */
const autoSummary = computed(() => richTextToPlainText(form.content).slice(0, 120))

async function loadPost(id: number): Promise<void> {
  loading.value = true
  try {
    const post = await postApi.get(id)
    Object.assign(form, {
      title: post.title,
      date: dayjs(post.date),
      category: post.category,
      content: post.content ?? '',
      summary: post.summary ?? '',
      status: post.status ?? 'published',
      views: post.views ?? 0,
    })
    // 等编辑器回写完自己解析的 HTML 后再取快照，避免刚打开就显示「未保存」
    scheduleEditorSync()
  } catch (error) {
    notFound.value = true
    message.error(error instanceof Error ? error.message : '文章加载失败')
  } finally {
    loading.value = false
  }
}

function goBack(): void {
  router.push({ name: 'posts' })
}

async function handleSubmit(): Promise<void> {
  if (notFound.value) return

  if (!form.title.trim()) {
    message.warning('请输入文章标题')
    return
  }

  const content = form.content.trim()

  if (isRichTextEmpty(content)) {
    message.warning('请填写文章正文')
    return
  }

  submitting.value = true
  try {
    const payload = {
      title: form.title.trim(),
      date: form.date.format('YYYY-MM-DD'),
      category: form.category,
      content: isRichTextEmpty(content) ? '' : content,
      // 摘要留空时按正文前 120 字自动截取（与输入框占位提示一致）
      summary: form.summary.trim() || autoSummary.value,
      status: form.status,
      views: Number(form.views) || 0,
    }

    if (editingId.value === null) {
      await postApi.create(payload)
      message.success('新增成功')
    } else {
      await postApi.update(editingId.value, payload)
      message.success('保存成功')
    }

    // 先更新快照，再跳转，避免被「未保存」守卫拦截
    takeSnapshot()
    router.push({ name: 'posts' })
  } catch (error) {
    message.error(error instanceof Error ? error.message : '操作失败')
  } finally {
    submitting.value = false
  }
}

/* ---------------------- 交互增强 ---------------------- */

function handleKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    if (!submitting.value && !loading.value) handleSubmit()
  }
}

onBeforeRouteLeave(() => {
  if (!dirty.value) return true
  return new Promise<boolean>((resolve) => {
    Modal.confirm({
      title: '离开当前页面？',
      content: '当前文章还有未保存的修改，离开后将会丢失。',
      okText: '放弃修改',
      okType: 'danger',
      cancelText: '继续编辑',
      onOk: () => resolve(true),
      onCancel: () => resolve(false),
    })
  })
})

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)
  applyNarrow(narrowQuery.matches)
  narrowQuery.addEventListener('change', handleNarrowQueryChange)

  // 分类必须先就绪：新增时要选默认值，编辑时要保证下拉能匹配上回填的 slug
  await loadCategories()

  if (editingId.value === null) {
    takeSnapshot()
  } else {
    await loadPost(editingId.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  narrowQuery.removeEventListener('change', handleNarrowQueryChange)
  stopResize()
  if (syncTimer) clearTimeout(syncTimer)
})
</script>

<template>
  <div class="edit-page">
    <!-- 顶部操作栏 -->
    <header class="edit-bar">
      <a-button type="text" class="edit-bar__back" @click="goBack">
        <template #icon><arrow-left-outlined /></template>
        返回列表
      </a-button>

      <h1 class="edit-bar__title">{{ isEdit ? '编辑文章' : '新增文章' }}</h1>

      <a-tag v-if="dirty" color="orange" :bordered="false">未保存</a-tag>

      <span class="edit-bar__spacer" />

      <a-radio-group v-model:value="viewMode" size="small" button-style="solid">
        <a-radio-button value="edit">编辑</a-radio-button>
        <a-radio-button value="split" :disabled="isNarrow">分屏</a-radio-button>
        <a-radio-button value="preview">预览</a-radio-button>
      </a-radio-group>

      <span class="edit-bar__hint">支持粘贴截图 · Ctrl + S 保存</span>
      <a-button @click="goBack">取消</a-button>
      <a-button type="primary" :loading="submitting" @click="handleSubmit">
        <template #icon><save-outlined /></template>
        保存文章
      </a-button>
    </header>

    <!-- 文章不存在 -->
    <div v-if="notFound" class="edit-missing">
      <a-result status="404" title="文章不存在" sub-title="该文章可能已被删除，请返回列表重试">
        <template #extra>
          <a-button type="primary" @click="goBack">返回文章列表</a-button>
        </template>
      </a-result>
    </div>

    <a-spin v-else :spinning="loading" wrapper-class-name="edit-spin">
      <div class="edit-body">
        <!-- 主区域：标题 + 富文本正文 -->
        <section class="edit-main">
          <a-input
            v-model:value="form.title"
            class="edit-title"
            placeholder="请输入文章标题…"
            :maxlength="120"
            allow-clear
          />

          <div ref="panesRef" class="edit-panes">
            <!-- 编辑区 -->
            <div
              v-show="viewMode !== 'preview'"
              class="edit-pane edit-pane--editor"
              :style="editorPaneStyle"
            >
              <RichTextEditor v-model="form.content" height="100%" class="edit-editor" />
            </div>

            <!-- 中缝拖拽条 -->
            <div
              v-if="viewMode === 'split'"
              class="edit-splitter"
              role="separator"
              aria-orientation="vertical"
              title="拖拽调整宽度"
              @mousedown="startResize"
            />

            <!-- 实时预览区 -->
            <div
              v-show="viewMode !== 'edit'"
              class="edit-pane edit-pane--preview"
              :style="previewPaneStyle"
            >
              <PostPreview
                :title="form.title"
                :date="form.date.format('YYYY-MM-DD')"
                :category="form.category"
                :views="Number(form.views) || 0"
                :summary="form.summary.trim()"
                :content="form.content"
              />
            </div>
          </div>
        </section>

        <!-- 侧栏：发布设置 -->
        <aside class="edit-side">
          <div class="side-card">
            <h2 class="side-card__title">发布设置</h2>
            <a-form layout="vertical">
              <a-form-item label="状态">
                <a-radio-group
                  v-model:value="form.status"
                  button-style="solid"
                  style="width: 100%"
                >
                  <a-radio-button value="published" class="side-radio">已发布</a-radio-button>
                  <a-radio-button value="draft" class="side-radio">草稿</a-radio-button>
                </a-radio-group>
              </a-form-item>

              <a-form-item label="发布日期">
                <a-date-picker v-model:value="form.date" style="width: 100%" :allow-clear="false" />
              </a-form-item>

              <a-form-item label="所属分类">
                <a-select v-model:value="form.category" style="width: 100%">
                  <a-select-option
                    v-for="item in categories"
                    :key="item.slug"
                    :value="item.slug"
                  >
                    {{ item.name }}
                  </a-select-option>
                </a-select>
              </a-form-item>

              <a-form-item label="阅读量">
                <a-input-number v-model:value="form.views" :min="0" style="width: 100%" />
              </a-form-item>
            </a-form>
          </div>

          <div class="side-card">
            <h2 class="side-card__title">摘要</h2>
            <a-form layout="vertical">
              <a-form-item label="摘要">
                <a-textarea
                  v-model:value="form.summary"
                  :rows="4"
                  :maxlength="200"
                  show-count
                  :placeholder="autoSummary || '选填，用于列表展示'"
                />
                <template #extra>留空时自动截取正文前 120 字作为摘要。</template>
              </a-form-item>
            </a-form>
          </div>
        </aside>
      </div>
    </a-spin>
  </div>
</template>

<style scoped>
.edit-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  /* 100vh - 顶栏 64px - 内容区上下留白 44px */
  height: calc(100vh - 108px);
  min-height: 520px;
}

/* ---------------------------- 顶部操作栏 ---------------------------- */

.edit-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 8px;
}

.edit-bar__back {
  padding-inline: 8px;
}

.edit-bar__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}

.edit-bar__spacer {
  flex: 1;
}

.edit-bar__hint {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

/* ------------------------------ 主体 ------------------------------ */

.edit-spin {
  flex: 1;
  min-height: 0;
}

.edit-spin :deep(.ant-spin-container) {
  height: 100%;
}

.edit-body {
  display: flex;
  gap: 16px;
  height: 100%;
  min-height: 0;
}

.edit-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
}

.edit-title {
  flex: none;
  height: 52px;
  padding: 0 16px;
  font-size: 19px;
  font-weight: 600;
}

/* allow-clear 会让 a-input 渲染出 affix wrapper，字号需作用到内部 input */
.edit-title :deep(.ant-input) {
  font-size: 19px;
  font-weight: 600;
}

.edit-editor {
  flex: 1 1 auto;
  min-height: 0;
}

/* ------------------------- 编辑 / 预览 分屏 ------------------------- */

/* 中缝本身就是 flex 项，所以容器不加 gap */
.edit-panes {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
}

.edit-pane {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

/* 宽度需与组件里的 SPLITTER_WIDTH 保持一致 */
.edit-splitter {
  position: relative;
  flex: none;
  width: 12px;
  cursor: col-resize;
}

.edit-splitter::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  background: #f0f0f0;
  border-radius: 1px;
  transform: translateX(-50%);
  transition: background-color 0.15s;
}

.edit-splitter:hover::before {
  background: #bfbfbf;
}

/* ------------------------------ 侧栏 ------------------------------ */

.edit-side {
  display: flex;
  flex: 0 0 320px;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.side-card {
  padding: 16px 18px 4px;
  background: #fff;
  border-radius: 8px;
}

.side-card__title {
  margin: 0 0 16px;
  padding-left: 9px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
  border-left: 3px solid #2f7d5c;
  line-height: 1.2;
}

.side-radio {
  width: 50%;
  text-align: center;
}

/* ---------------------------- 窄屏适配 ---------------------------- */

@media (max-width: 1100px) {
  .edit-page {
    height: auto;
  }

  .edit-body {
    flex-direction: column;
    height: auto;
  }

  .edit-side {
    flex: none;
    overflow-y: visible;
  }

  /* 窄屏改为上下堆叠，两个面板都给固定高度 */
  .edit-panes {
    flex: none;
  }

  .edit-pane--editor {
    height: 420px;
  }

  .edit-pane--preview {
    height: 560px;
  }

  .edit-splitter {
    display: none;
  }

  /* 覆盖组件上 height="100%" 的内联样式，避免父级无固定高度时塌陷 */
  .edit-editor {
    height: 420px !important;
  }

  .edit-bar__hint {
    display: none;
  }
}
</style>
