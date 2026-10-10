<script setup lang="ts">
import type { PostGroup } from '@blog/shared'
import AppIcon from './AppIcon.vue'

defineProps<{ groups: PostGroup[] }>()
</script>

<template>
  <div class="card-base p-4 md:p-6">
    <section v-for="group in groups" :key="group.year">
      <!-- 年份行 -->
      <div class="flex h-[3.75rem] w-full flex-row items-center">
        <div
          class="w-[15%] text-right text-2xl font-bold text-[var(--title)] md:w-[10%]"
        >
          {{ group.year }}
        </div>
        <div class="w-[15%] md:w-[10%]">
          <!-- 时间轴节点 -->
          <div
            class="mx-auto h-3 w-3 rounded-full border-2 border-[var(--hilight-color)] bg-none"
          />
        </div>
        <div class="w-[70%] pl-2 text-left text-sm text-[var(--text-secondary)] md:w-[80%]">
          {{ group.posts.length }} 文章
        </div>
      </div>

      <!-- 文章行 -->
      <div
        v-for="post in group.posts"
        :key="post.id"
        class="group relative h-10 w-full rounded-lg transition hover:bg-[var(--btn-plain-bg)]"
      >
        <div class="flex h-full flex-row items-center justify-start">
          <!-- 月-日 -->
          <div
            class="w-[15%] text-right text-sm text-[var(--text-secondary)] md:w-[10%]"
          >
            {{ post.date.slice(5) }}
          </div>

          <!-- 虚线 + 圆点 -->
          <div
            class="dash-line relative flex h-full w-[15%] items-center md:w-[10%]"
          >
            <div
              class="z-50 mx-auto h-1 w-1 rounded bg-[var(--hilight-color)] transition-all duration-200 group-hover:h-5"
            />
          </div>

          <!-- 标题（无引用链接时退化为纯文本） -->
          <a
            v-if="post.link"
            :href="post.link"
            :aria-label="post.title"
            target="_blank"
            rel="noopener noreferrer"
            :title="post.title"
            class="w-[70%] overflow-hidden overflow-ellipsis whitespace-nowrap pr-8 text-left text-sm font-bold text-75 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[var(--hilight-color)] md:max-w-full md:w-[70%]"
          >
            {{ post.title }}
          </a>
          <span
            v-else
            :title="post.title"
            class="w-[70%] overflow-hidden overflow-ellipsis whitespace-nowrap pr-8 text-left text-sm font-bold text-75 transition-all duration-200 group-hover:translate-x-1 md:max-w-full md:w-[70%]"
          >
            {{ post.title }}
          </span>

          <!-- 外链图标 -->
          <div v-if="post.link" class="hidden justify-start gap-4 md:flex md:w-[10%]">
            <a
              :href="post.link"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`打开 ${post.title}`"
              class="text-[var(--text-secondary)] transition hover:text-[var(--hilight-color)]"
            >
              <AppIcon name="arrow" :size="14" />
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
