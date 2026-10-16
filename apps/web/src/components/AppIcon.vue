<script setup lang="ts">
import type { IconName } from '@blog/shared'

/**
 * 轻量图标组件 —— 内置原站使用的一套线性图标。
 * 用内联 SVG 绘制，避免额外依赖。
 */
withDefaults(
  defineProps<{
    name: IconName
    size?: number | string
  }>(),
  { size: '1em' },
)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 1024 1024"
    fill="currentColor"
    aria-hidden="true"
    class="shrink-0"
  >
    <!-- 首页 / 朋友圈 -->
    <path
      v-if="name === 'home'"
      d="M512 96 96 416v448a64 64 0 0 0 64 64h224V672h256v256h224a64 64 0 0 0 64-64V416L512 96zm0 96 320 256v416h-96V640a32 32 0 0 0-32-32H320a32 32 0 0 0-32 32v224h-96V448l320-256z"
    />
    <!-- 文章：列表 -->
    <path
      v-else-if="name === 'order'"
      d="M160 224h704v96H160v-96zm0 224h704v96H160v-96zm0 224h448v96H160v-96z"
    />
    <!-- 个人成长 -->
    <path
      v-else-if="name === 'life'"
      d="M512 928C320 800 128 640 128 416a224 224 0 0 1 384-160 224 224 0 0 1 384 160c0 224-192 384-384 512z"
    />
    <!-- 关注 / 通用实心 -->
    <path
      v-else-if="name === 'favor'"
      d="M512 64 640 384l352 32-266 232 80 344-294-176-294 176 80-344L32 416l352-32L512 64z"
    />
    <!-- 定位 -->
    <path
      v-else-if="name === 'location'"
      d="M512 64a320 320 0 0 0-320 320c0 240 320 576 320 576s320-336 320-576A320 320 0 0 0 512 64zm0 448a128 128 0 1 1 0-256 128 128 0 0 1 0 256z"
    />
    <!-- 太阳 -->
    <path
      v-else-if="name === 'sun'"
      d="M512 288a224 224 0 1 0 0 448 224 224 0 0 0 0-448zm0-224h0v128h0V64zm0 768h0v128h0v-128zM64 512h128v0H64v0zm768 0h128v0h-128v0zM186 186l90 90-90 90-90-90 90-90zm652 0 90 90-90 90-90-90 90-90zM186 748l90-90 90 90-90 90-90-90zm652 0 90-90 90 90-90 90-90-90z"
    />
    <!-- 月亮 -->
    <path
      v-else-if="name === 'moon'"
      d="M512 64a448 448 0 1 0 0 896 448 448 0 0 0 0-896zm0 64a384 384 0 1 1 0 768A384 384 0 0 1 512 128z"
    />
    <!-- 搜索 -->
    <path
      v-else-if="name === 'search'"
      d="M448 128a320 320 0 1 0 0 640 320 320 0 0 0 0-640zm0 64a256 256 0 1 1 0 512 256 256 0 0 1 0-512zm224 434 224 224-46 46-224-224 46-46z"
    />
    <!-- 视频号 -->
    <path
      v-else-if="name === 'video'"
      d="M128 256h768v512H128V256zm64 64v384h640V320H192zm192 64 224 128-224 128V384z"
    />
  </svg>
</template>
