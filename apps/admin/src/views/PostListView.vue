<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import {
  ADMIN_PAGE_SIZE,
  CONTENT_STATUS_LABELS,
  REAL_CATEGORIES,
  getCategoryName,
  postApi,
} from '@blog/shared'
import type { ContentStatus, Post } from '@blog/shared'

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

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  title: '',
  date: dayjs() as Dayjs,
  category: REAL_CATEGORIES[0]?.slug ?? '',
  link: '',
  summary: '',
  status: 'published' as ContentStatus,
  views: 0,
})

const modalTitle = computed(() => (editingId.value === null ? '新增文章' : '编辑文章'))

function openCreate(): void {
  editingId.value = null
  Object.assign(form, {
    title: '',
    date: dayjs(),
    category: REAL_CATEGORIES[0]?.slug ?? '',
    link: '',
    summary: '',
    status: 'published' as ContentStatus,
    views: 0,
  })
  modalOpen.value = true
}

function openEdit(record: Post): void {
  editingId.value = record.id
  Object.assign(form, {
    title: record.title,
    date: dayjs(record.date),
    category: record.category,
    link: record.link,
    summary: record.summary ?? '',
    status: record.status ?? 'published',
    views: record.views ?? 0,
  })
  modalOpen.value = true
}

async function handleSubmit(): Promise<void> {
  if (!form.title.trim()) {
    message.warning('请输入文章标题')
    return
  }
  if (!form.link.trim()) {
    message.warning('请输入文章链接')
    return
  }

  submitting.value = true
  try {
    const payload = {
      title: form.title.trim(),
      date: form.date.format('YYYY-MM-DD'),
      category: form.category,
      link: form.link.trim(),
      summary: form.summary.trim(),
      status: form.status,
      views: Number(form.views) || 0,
    }

    if (editingId.value === null) {
      await postApi.create(payload)
      message.success('新增成功')
    } else {
      await postApi.update(editingId.value, payload)
      message.success('保存成功')
    }

    modalOpen.value = false
    fetchList()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '操作失败')
  } finally {
    submitting.value = false
  }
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
        placeholder="搜索标题或链接"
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

      <a-button type="primary" @click="openCreate">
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
          <a :href="record.link" target="_blank" rel="noopener">{{ record.title }}</a>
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
            <a @click="openEdit(record)">编辑</a>
            <a class="danger-link" @click="handleDelete(record)">删除</a>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:open="modalOpen"
      :title="modalTitle"
      :confirm-loading="submitting"
      :width="640"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSubmit"
    >
      <a-form layout="vertical" style="margin-top: 16px">
        <a-form-item label="文章标题" required>
          <a-input v-model:value="form.title" placeholder="请输入文章标题" allow-clear />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="发布日期" required>
              <a-date-picker
                v-model:value="form.date"
                style="width: 100%"
                :allow-clear="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属分类" required>
              <a-select v-model:value="form.category" style="width: 100%">
                <a-select-option v-for="item in REAL_CATEGORIES" :key="item.slug" :value="item.slug">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="文章链接" required>
          <a-input v-model:value="form.link" placeholder="https://" allow-clear />
        </a-form-item>

        <a-form-item label="摘要">
          <a-textarea v-model:value="form.summary" :rows="3" placeholder="选填，用于列表展示" />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="状态">
              <a-radio-group v-model:value="form.status" button-style="solid">
                <a-radio-button value="published">已发布</a-radio-button>
                <a-radio-button value="draft">草稿</a-radio-button>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="阅读量">
              <a-input-number v-model:value="form.views" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.danger-link {
  color: #cf1322;
}
</style>
