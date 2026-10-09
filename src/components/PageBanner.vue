<script setup lang="ts">
/**
 * 页面顶部横幅 —— 原站每个内页都有的大图 banner + 右下角作者信息。
 */
withDefaults(
  defineProps<{
    /** 横幅标题 */
    title?: string
    /** 横幅副标题 */
    subtitle?: string
    /** 渐变起始色 */
    from?: string
    /** 渐变结束色 */
    to?: string
    /** 高度类 */
    heightClass?: string
  }>(),
  {
    from: '#3b3eff',
    to: '#7c5cff',
    heightClass: 'h-40 md:h-52',
  },
)
</script>

<template>
  <div class="relative">
    <div
      class="w-full"
      :class="heightClass"
      :style="{
        backgroundImage: `linear-gradient(120deg, ${from} 0%, ${to} 100%)`,
      }"
    >
      <div class="flex h-full flex-col items-center justify-center px-6 text-center">
        <h2 v-if="title" class="text-2xl font-bold text-white md:text-3xl">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="mt-2 text-sm text-white/70">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <!-- 右下角作者信息 -->
    <div class="absolute bottom-4 right-4 flex items-center md:right-10">
      <span class="mr-2 flex flex-col">
        <span class="text-right text-white">李末动</span>
        <span class="text-right text-xs text-[#d6d6d6]">
          君子敬其在己者，而不慕其在天者
        </span>
      </span>
      <img
        src="/avatar.svg"
        alt="李末动的头像"
        class="h-11 w-11 rounded-full border-2 border-white"
        width="44"
        height="44"
      />
    </div>
  </div>
</template>
