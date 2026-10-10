<script setup lang="ts">
/**
 * 富文本编辑器（基于 wangEditor 5 的轻量封装）
 *
 * - `v-model` 双向绑定 HTML 字符串，可直接存入 Post.content
 * - 工具栏保留标题、加粗、列表、引用、代码块、表格、链接、图片、表情等
 * - 图片（选择文件 / 粘贴截图 / 拖拽）会先等比压缩，再以 base64 内联写入正文。
 *   项目目前没有后端上传接口（`D:\lsh\share-blog-server` 无文件上传端点），
 *   等后端提供上传接口后，把 `customUpload` 内部换成上传请求、返回真实 URL 即可。
 * - 视频菜单依赖后端上传，暂剔除
 */
import '@wangeditor/editor/dist/css/style.css'
import { onBeforeUnmount, shallowRef } from 'vue'
import { message } from 'ant-design-vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { DomEditor, SlateTransforms } from '@wangeditor/editor'
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'

/** 正文 HTML，配合 v-model 使用 */
const valueHtml = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    /** 编辑器整体高度，传 '100%' 可撑满父容器 */
    height?: string
  }>(),
  { height: '320px' },
)

const editorRef = shallowRef<IDomEditor>()

/** 工具栏配置：视频类菜单依赖服务端上传，暂剔除 */
const toolbarConfig: Partial<IToolbarConfig> = {
  excludeKeys: ['group-video', 'insertVideo', 'uploadVideo', 'fullScreen'],
}

/* ---------------------------- 图片处理 ---------------------------- */

/** 单张图片原图体积上限 */
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
/** 压缩后的最大宽度，超过则等比缩小 */
const MAX_IMAGE_WIDTH = 1600

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('图片解码失败'))
    image.src = src
  })
}

/**
 * 图片转内联 base64：超过 MAX_IMAGE_WIDTH 的等比压缩，避免正文体积失控。
 * GIF（动图）与 SVG（矢量）走 canvas 会丢特性，直接原样内联。
 */
async function imageToInlineUrl(file: File): Promise<string> {
  const dataUrl = await readAsDataURL(file)
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return dataUrl

  const image = await loadImage(dataUrl)
  if (!image.naturalWidth || image.naturalWidth <= MAX_IMAGE_WIDTH) return dataUrl

  const canvas = document.createElement('canvas')
  canvas.width = MAX_IMAGE_WIDTH
  canvas.height = Math.round((image.naturalHeight * MAX_IMAGE_WIDTH) / image.naturalWidth)

  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

  // PNG 保留透明通道，其余统一转 JPEG 以明显减小体积
  return file.type === 'image/png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.85)
}

/** 编辑器配置 */
const editorConfig: Partial<IEditorConfig> = {
  placeholder: '开始撰写正文：支持标题、加粗、列表、引用、代码块、表格、链接、图片等…',
  scroll: false,
  MENU_CONF: {
    uploadImage: {
      // 工具栏「上传图片」按钮选中的文件走这里
      async customUpload(
        file: File,
        insertFn: (url: string, alt?: string, href?: string) => void,
      ): Promise<void> {
        const url = await prepareImage(file)
        if (url) insertFn(url, file.name, '')
      },
    },
  },
}

function handleCreated(editor: IDomEditor): void {
  editorRef.value = editor
}

/* ---------------------- 图片插入（粘贴 / 拖拽） ---------------------- */

/** 校验并转成可直接内联的地址，失败时提示并返回空 */
async function prepareImage(file: File): Promise<string> {
  const label = file.name || '未命名'
  if (file.size > MAX_IMAGE_SIZE) {
    message.warning(`图片「${label}」超过 5MB，请压缩后再插入`)
    return ''
  }
  try {
    return await imageToInlineUrl(file)
  } catch {
    message.error(`图片「${label}」处理失败，请重试`)
    return ''
  }
}

/** 从剪贴板 / 拖拽数据里挑出图片文件 */
function pickImageFiles(data: DataTransfer | null): File[] {
  if (!data) return []
  return Array.from(data.files).filter((file) => file.type.startsWith('image/'))
}

/** 按 wangEditor 的 image 节点结构插入，多张图按顺序落位 */
async function insertImages(files: File[]): Promise<void> {
  const editor = editorRef.value
  if (!editor) return

  // 先聚焦并确保存在选区，否则 insertNodes 无处可插
  editor.focus()
  if (editor.selection == null) editor.restoreSelection()

  // 代码块内是纯文本环境，塞进去会破坏代码结构
  if (DomEditor.getSelectedNodeByType(editor, 'code')) {
    message.warning('代码块内不能插入图片，请先移出代码块')
    return
  }

  for (const file of files) {
    const url = await prepareImage(file)
    if (!url) continue
    SlateTransforms.insertNodes(editor, {
      type: 'image',
      src: url,
      href: '',
      alt: file.name,
      style: {},
      children: [{ text: '' }],
    })
  }
}

/**
 * 自行接管图片粘贴。
 * wangEditor 内置的粘贴走 `MENU_CONF.uploadImage`，且受平台标志与菜单禁用态影响
 * （选区非折叠、在代码块/引用/标题内时上传菜单会被禁用），这里直接拦截更稳。
 */
function handlePaste(event: ClipboardEvent): void {
  const files = pickImageFiles(event.clipboardData)
  if (!files.length) return
  event.preventDefault()
  event.stopPropagation()
  insertImages(files)
}

/** 拖拽图片文件到编辑器 */
function handleDrop(event: DragEvent): void {
  const files = pickImageFiles(event.dataTransfer)
  if (!files.length) return
  event.preventDefault()
  event.stopPropagation()
  insertImages(files)
}

onBeforeUnmount(() => {
  // 组件销毁时同步销毁编辑器实例，避免内存泄漏
  editorRef.value?.destroy()
})
</script>

<template>
  <div
    class="rich-editor"
    :style="{ height }"
    @paste.capture="handlePaste"
    @drop.capture="handleDrop"
  >
    <Toolbar
      class="rich-editor__toolbar"
      :editor="editorRef"
      :default-config="toolbarConfig"
      mode="default"
    />
    <Editor
      v-model="valueHtml"
      class="rich-editor__body"
      :default-config="editorConfig"
      mode="default"
      @on-created="handleCreated"
    />
  </div>
</template>

<style scoped>
.rich-editor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.rich-editor:focus-within {
  border-color: #4096ff;
  box-shadow: 0 0 0 2px rgba(5, 145, 255, 0.1);
}

.rich-editor__toolbar {
  flex: none;
  border-bottom: 1px solid #f0f0f0;
}

/* 编辑器主体撑满剩余高度，内容超出时内部滚动 */
.rich-editor__body {
  flex: 1 1 auto;
  min-height: 240px;
  overflow-y: auto;
}

/* wangEditor 默认工具栏自带边框，这里交给外层容器统一控制 */
.rich-editor :deep(.w-e-toolbar) {
  border: none;
  background: #fafafa;
}

.rich-editor :deep(.w-e-text-container) {
  background: #fff;
}

/* 空内容占位符字号与表单保持一致 */
.rich-editor :deep(.w-e-text-placeholder) {
  top: 12px;
  font-style: normal;
}
</style>
