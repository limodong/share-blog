<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { TableColumnsType } from 'ant-design-vue'
import { categoryApi } from '@blog/shared'
import type { Category } from '@blog/shared'

const loading = ref(true)
const rows = ref<Category[]>([])

const maxCount = computed(() => rows.value.reduce((max, item) => Math.max(max, item.count ?? 0), 1))

const columns: TableColumnsType = [
  { title: '分类名称', dataIndex: 'name', key: 'name', width: 220 },
  { title: 'Slug', dataIndex: 'slug', key: 'slug', width: 200 },
  { title: '文章数', dataIndex: 'count', key: 'count', width: 100, align: 'right' },
  { title: '占比', key: 'ratio' },
]

onMounted(async () => {
  try {
    rows.value = await categoryApi.list()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="page-card">
    <a-alert
      type="info"
      show-icon
      message="分类来源于共享层常量（packages/shared/src/constants），展示端与管理后台共用同一份定义。"
      style="margin-bottom: 16px"
    />

    <a-table
      :data-source="rows"
      :columns="columns"
      :loading="loading"
      :pagination="false"
      row-key="slug"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'slug'">
          <a-tag>{{ record.slug }}</a-tag>
        </template>
        <template v-else-if="column.key === 'count'">
          {{ record.count ?? 0 }}
        </template>
        <template v-else-if="column.key === 'ratio'">
          <a-progress
            :percent="Math.round(((record.count ?? 0) / maxCount) * 100)"
            size="small"
            stroke-color="#2f7d5c"
          />
        </template>
      </template>
    </a-table>
  </div>
</template>
