<script setup lang="ts">
import type { PostGroup } from '@blog/shared'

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

      <!-- 文章行（点击进入详情页） -->
      <RouterLink
        v-for="post in group.posts"
        :key="post.id"
        :to="`/blog/post/${post.id}`"
        class="group relative flex h-10 w-full items-center rounded-lg transition hover:bg-[var(--btn-plain-bg)]"
      >
        <div class="flex h-full w-full flex-row items-center justify-start">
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

          <!-- 标题 -->
          <span
            :title="post.title"
            class="w-[70%] overflow-hidden overflow-ellipsis whitespace-nowrap pr-8 text-left text-sm font-bold text-75 transition-all duration-200 group-hover:translate-x-1 md:max-w-full md:w-[70%]"
          >
            {{ post.title }}
          </span>
        </div>
      </RouterLink>
    </section>
  </div>
</template>
