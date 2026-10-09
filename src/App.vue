<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
</script>

<template>
  <AppLayout>
    <RouterView v-slot="{ Component, route }">
      <Transition name="fade">
        <!--
          Transition 要求唯一的根元素，但页面组件（如 BlogView）是多根结构，
          因此用一层 div 包裹，避免 Vue 在切换时找不到可施加 class 的元素，
          导致 fade-enter-from 的 opacity:0 残留、内容区渲染空白。
        -->
        <div :key="route.path" class="route-fade-root">
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </AppLayout>
</template>
