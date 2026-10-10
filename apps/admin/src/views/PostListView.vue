<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import {
  ADMIN_PAGE_SIZE,
  CONTENT_STATUS_LABELS,
  REAL_CATEGORIES,
  getCategoryName,
  postApi,
} from '@blog/shared'
import type { ContentStatus, Post } from '@blog/shared'

const router = useRouter()

const loading = ref(false)
const rows = ref<Post[]>([])
const total = ref(0)

const query = reactive({
  keyword: '',
  category: '',
  status: '' as ContentStatus | '',
  page: 1,
  pageSize: ADMIN_PAGE_SIZE,
})

const pagination = computed(() => ({
  current: query.page,
  pageSize: query.pageSize,
  total: total.value,
  showSizeChanger: true,
  showTotal: (value: number) => `共 ${value} 条`,
}))

const columns: TableColumnsType = [
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '分类', dataIndex: 'category', key: 'category', width: 170 },
  { title: '发布日期', dataIndex: 'date', key: 'date', width: 130 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '阅读量', dataIndex: 'views', key: 'views', width: 110, align: 'right' },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const result = await postApi.list({ ...query })
    rows.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch(): void {
  query.page = 1
  fetchList()
}

function handleReset(): void {
  query.keyword = ''
  query.category = ''
  query.status = ''
  query.page = 1
  fetchList()
}

function handleTableChange(pager: { current?: number; pageSize?: number }): void {
  query.page = pager.current ?? 1
  query.pageSize = pager.pageSize ?? ADMIN_PAGE_SIZE
  fetchList()
}

/* ---------------------------- 新增 / 编辑 ---------------------------- */

/** 新增与编辑均跳转到独立页面，列表页不再内嵌表单 */
function goCreate(): void {
  router.push({ name: 'post-create' })
}

function goEdit(record: Post): void {
  router.push({ name: 'post-edit', params: { id: record.id } })
}

function handleDelete(record: Post): void {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除《${record.title}》吗？该操作不可恢复。`,
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      await postApi.remove(record.id)
      message.success('删除成功')
      if (rows.value.length === 1 && query.page > 1) query.page -= 1
      fetchList()
    },
  })
}

onMounted(fetchList)
</script>

<template>
  <div class="page-card">
    <div class="toolbar">
      <a-input
        v-model:value="query.keyword"
        placeholder="搜索标题或引用链接"
        allow-clear
        style="width: 240px"
        @press-enter="handleSearch"
      >
        <template #prefix><search-outlined /></template>
      </a-input>

      <a-select v-model:value="query.category" style="width: 180px" placeholder="全部分类">
        <a-select-option value="">全部分类</a-select-option>
        <a-select-option v-for="item in REAL_CATEGORIES" :key="item.slug" :value="item.slug">
          {{ item.name }}
        </a-select-option>
      </a-select>

      <a-select v-model:value="query.status" style="width: 140px" placeholder="全部状态">
        <a-select-option value="">全部状态</a-select-option>
        <a-select-option value="published">已发布</a-select-option>
        <a-select-option value="draft">草稿</a-select-option>
      </a-select>

      <a-button type="primary" @click="handleSearch">查询</a-button>
      <a-button @click="handleReset">
        <template #icon><reload-outlined /></template>
        重置
      </a-button>

      <span class="toolbar-spacer" />

      <a-button type="primary" @click="goCreate">
        <template #icon><plus-outlined /></template>
        新增文章
      </a-button>
    </div>

    <a-table
      :data-source="rows"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: 960 }"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'title'">
          <div class="title-cell">
            <a
              v-if="record.link"
              :href="record.link"
              target="_blank"
              rel="noopener"
              class="title-cell__text"
              :title="record.title"
            >
              {{ record.title }}
            </a>
            <span v-else class="title-cell__text" :title="record.title">{{ record.title }}</span>
            <a-tag v-if="record.content" color="blue" :bordered="false">原创</a-tag>
            <a-tag v-else :bordered="false">引用</a-tag>
          </div>
        </template>
        <template v-else-if="column.key === 'category'">
          <a-tag color="green">{{ getCategoryName(record.category) }}</a-tag>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-badge
            :status="record.status === 'draft' ? 'default' : 'success'"
            :text="CONTENT_STATUS_LABELS[(record.status ?? 'published') as ContentStatus]"
          />
        </template>
        <template v-else-if="column.key === 'views'">
          {{ (record.views ?? 0).toLocaleString() }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a @click="goEdit(record)">编辑</a>
            <a class="danger-link" @click="handleDelete(record)">删除</a>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

<style scoped>
.danger-link {
  color: #cf1322;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.title-cell__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title-cell :deep(.ant-tag) {
  flex: none;
  margin-inline-end: 0;
}
</style>
