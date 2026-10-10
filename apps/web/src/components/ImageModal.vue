<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const { previewSrc } = storeToRefs(ui)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="previewSrc"
      class="fixed inset-0 z-[100] grid place-content-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="图片预览"
      @click="ui.closePreview()"
    >
      <img
        :src="previewSrc"
        alt="预览图"
        class="mx-auto block max-h-[85vh] w-auto rounded-md bg-white p-2"
      />
    </div>
  </Teleport>
</template>
