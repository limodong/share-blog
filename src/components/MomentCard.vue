<script setup lang="ts">
import { ref } from 'vue'
import type { Moment } from '@/types'
import { useUiStore } from '@/stores/ui'
import AppIcon from './AppIcon.vue'
import RichText from './RichText.vue'

const props = defineProps<{ moment: Moment }>()

const ui = useUiStore()
const favored = ref(false)
const count = ref(props.moment.favors)

/** 点击点赞，效果与原站一致（增减 1） */
function toggleFavor() {
  favored.value = !favored.value
  count.value += favored.value ? 1 : -1
}

/** 中文日期：2026 年 01 月 08 日 */
const prettyDate = props.moment.date
  .split('-')
  .reduce((acc, part, i) => {
    if (i === 0) return `${part} 年`
    if (i === 1) return `${acc} ${part} 月`
    return `${acc} ${part} 日`
  }, '')
  .trim()
</script>

<template>
  <article class="border-b border-[var(--content-border)] py-10">
    <!-- 作者行 -->
    <div class="mb-[5px] flex items-center">
      <img
        src="/avatar.svg"
        alt="李末动的头像"
        class="h-11 w-11 rounded-full"
        width="44"
        height="44"
      />
      <span class="ml-3 flex flex-col">
        <span class="text-[var(--title)]">李末动</span>
        <span class="text-sm text-[var(--text-secondary)]">{{ prettyDate }}</span>
      </span>
    </div>

    <!-- 正文 -->
    <div class="pl-[3.75rem]">
      <RichText :text="moment.content" class="mb-[8px] leading-7" />

      <!-- 配图 -->
      <div
        v-if="moment.images?.length"
        class="mb-3 flex max-w-[30rem] flex-row flex-wrap content-center gap-2"
      >
        <a
          v-for="(img, i) in moment.images"
          :key="i"
          class="relative w-1/4 cursor-zoom-in pb-[25%]"
          @click.prevent="ui.openPreview(img.src)"
        >
          <img
            :src="img.src"
            :alt="img.alt"
            class="absolute inset-0 h-full w-full rounded object-cover"
            loading="lazy"
          />
        </a>
      </div>

      <!-- 定位 -->
      <div
        v-if="moment.location"
        class="mb-3 flex items-center text-xs text-[var(--index-location)]"
      >
        <AppIcon name="location" :size="12" />
        <span class="ml-1">{{ moment.location }}</span>
      </div>

      <!-- 点赞 -->
      <div class="flex items-center px-4 py-2 text-xs">
        <button
          type="button"
          class="favor-btn flex cursor-pointer items-center"
          :class="{ 'is-active': favored }"
          :aria-pressed="favored"
          @click="toggleFavor"
        >
          <AppIcon name="favor" :size="14" />
          <span class="ml-1">{{ count }}</span>
        </button>
      </div>
    </div>
  </article>
</template>
