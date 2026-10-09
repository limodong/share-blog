import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 全局 UI 状态：图片预览弹窗。
 * 对应原站 #modal 点击图片放大的交互。
 */
export const useUiStore = defineStore('ui', () => {
  const previewSrc = ref<string | null>(null)

  function openPreview(src: string) {
    previewSrc.value = src
  }

  function closePreview() {
    previewSrc.value = null
  }

  return { previewSrc, openPreview, closePreview }
})
