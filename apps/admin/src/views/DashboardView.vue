<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { TableColumnsType } from 'ant-design-vue'
import {
  AppstoreOutlined,
  EyeOutlined,
  FileTextOutlined,
  MessageOutlined,
} from '@ant-design/icons-vue'
import { categoryApi, dashboardApi, getCategoryName, postApi } from '@blog/shared'
import type { Category, DashboardStat, Post } from '@blog/shared'

const loading = ref(true)
const stats = ref<DashboardStat>({ posts: 0, moments: 0, categories: 0, views: 0 })
const recentPosts = ref<Post[]>([])
const categories = ref<Category[]>([])

const cards = computed(() => [
  { key: 'posts', title: '文章总数', value: stats.value.posts, icon: FileTextOutlined, color: '#2f7d5c' },
  { key: 'moments', title: '动态总数', value: stats.value.moments, icon: MessageOutlined, color: '#1677ff' },
  { key: 'categories', title: '分类数量', value: stats.value.categories, icon: AppstoreOutlined, color: '#d48806' },
  { key: 'views', title: '累计阅读', value: stats.value.views, icon: EyeOutlined, color: '#cf1322' },
])

const maxCount = computed(() =>
  categories.value.reduce((max, item) => Math.max(max, item.count ?? 0), 1),
)

const columns: TableColumnsType = [
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '分类', dataIndex: 'category', key: 'category', width: 180 },
  { title: '日期', dataIndex: 'date', key: 'date', width: 130 },
  { title: '阅读量', dataIndex: 'views', key: 'views', width: 110, align: 'right' },
]

onMounted(async () => {
  try {
    const [stat, allPosts, cats] = await Promise.all([
      dashboardApi.stats(),
      postApi.all(),
      categoryApi.list(),
    ])
    stats.value = stat
    recentPosts.value = allPosts.slice(0, 6)
    categories.value = cats
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard">
    <a-row :gutter="[16, 16]">
      <a-col v-for="card in cards" :key="card.key" :xs="24" :sm="12" :xl="6">
        <a-card :loading="loading" :bordered="false">
          <div class="stat">
            <div class="stat-icon" :style="{ backgroundColor: card.color }">
              <component :is="card.icon" />
            </div>
            <div>
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">{{ card.value.toLocaleString() }}</div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-top: 16px">
      <a-col :xs="24" :xl="16">
        <a-card title="最近发布" :bordered="false" :loading="loading">
          <a-table
            :data-source="recentPosts"
            :columns="columns"
            :pagination="false"
            row-key="id"
            size="middle"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'category'">
                <a-tag color="green">{{ getCategoryName(record.category) }}</a-tag>
              </template>
              <template v-else-if="column.key === 'views'">
                {{ (record.views ?? 0).toLocaleString() }}
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>

      <a-col :xs="24" :xl="8">
        <a-card title="分类分布" :bordered="false" :loading="loading">
          <div v-for="item in categories" :key="item.slug" class="cat-row">
            <div class="cat-head">
              <span class="cat-name">{{ item.name }}</span>
              <span class="cat-count">{{ item.count ?? 0 }}</span>
            </div>
            <a-progress
              :percent="Math.round(((item.count ?? 0) / maxCount) * 100)"
              :show-info="false"
              size="small"
              stroke-color="#2f7d5c"
            />
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 10px;
  color: #fff;
  font-size: 22px;
}

.stat-title {
  color: rgba(0, 0, 0, 0.45);
  font-size: 13px;
}

.stat-value {
  margin-top: 2px;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.2;
}

.cat-row + .cat-row {
  margin-top: 14px;
}

.cat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 13px;
}

.cat-name {
  color: rgba(0, 0, 0, 0.75);
}

.cat-count {
  color: rgba(0, 0, 0, 0.45);
}
</style>
