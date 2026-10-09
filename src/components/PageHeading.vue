<script setup lang="ts">
/** 内页通用标题区 */
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <header class="mb-6 border-b border-[var(--content-border)] pb-5">
    <h2 class="text-xl font-bold text-[var(--title)]">{{ title }}</h2>
    <p v-if="description" class="mt-2 text-sm text-[var(--text-secondary)]">
      {{ description }}
    </p>
  </header>
</template>
