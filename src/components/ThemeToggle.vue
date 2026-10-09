<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useThemeStore } from '@/stores/theme'
import AppIcon from './AppIcon.vue'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)

const label = computed(() => (isDark.value ? '切换到亮色模式' : '切换到暗色模式'))
</script>

<template>
  <button
    type="button"
    class="theme-toggle grid h-8 w-8 place-content-center rounded-lg text-[var(--text-secondary)] transition hover:text-[var(--hilight-color)]"
    :aria-label="label"
    :title="label"
    @click="themeStore.toggle()"
  >
    <AppIcon :name="isDark ? 'sun' : 'moon'" :size="18" />
  </button>
</template>
