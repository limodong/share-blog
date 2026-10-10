<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { ADMIN_PAGE_SIZE, CONTENT_STATUS_LABELS, momentApi } from '@blog/shared'
import type { ContentStatus, Moment } from '@blog/shared'

const loading = ref(false)
const rows = ref<Moment[]>([])
const total = ref(0)

const query = reactive({
  keyword: '',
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
  { title: '内容', dataIndex: 'content', key: 'content', ellipsis: true },
  { title: '日期', dataIndex: 'date', key: 'date', width: 130 },
  { title: '点赞', dataIndex: 'favors', key: 'favors', width: 90, align: 'right' },
  { title: '定位', dataIndex: 'location', key: 'location', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 130, fixed: 'right' },
]

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const result = await momentApi.list({ ...query })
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
  date: dayjs() as Dayjs,
  content: '',
  favors: 0,
  location: '',
  status: 'published' as ContentStatus,
})

const modalTitle = computed(() => (editingId.value === null ? '新增动态' : '编辑动态'))

function openCreate(): void {
  editingId.value = null
  Object.assign(form, {
    date: dayjs(),
    content: '',
    favors: 0,
    location: '',
    status: 'published' as ContentStatus,
  })
  modalOpen.value = true
}

function openEdit(record: Moment): void {
  editingId.value = record.id
  Object.assign(form, {
    date: dayjs(record.date),
    content: record.content,
    favors: record.favors,
    location: record.location ?? '',
    status: record.status ?? 'published',
  })
  modalOpen.value = true
}

async function handleSubmit(): Promise<void> {
  if (!form.content.trim()) {
    message.warning('请输入动态内容')
    return
  }

  submitting.value = true
  try {
    const payload = {
      date: form.date.format('YYYY-MM-DD'),
      content: form.content.trim(),
      favors: Number(form.favors) || 0,
      location: form.location.trim() || undefined,
      status: form.status,
    }

    if (editingId.value === null) {
      await momentApi.create(payload)
      message.success('新增成功')
    } else {
      await momentApi.update(editingId.value, payload)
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

function handleDelete(record: Moment): void {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这条动态吗？该操作不可恢复。',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      await momentApi.remove(record.id)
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
        placeholder="搜索动态内容"
        allow-clear
        style="width: 260px"
        @press-enter="handleSearch"
      >
        <template #prefix><search-outlined /></template>
      </a-input>

      <a-button type="primary" @click="handleSearch">查询</a-button>
      <a-button @click="handleReset">
        <template #icon><reload-outlined /></template>
        重置
      </a-button>

      <span class="toolbar-spacer" />

      <a-button type="primary" @click="openCreate">
        <template #icon><plus-outlined /></template>
        新增动态
      </a-button>
    </div>

    <a-table
      :data-source="rows"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: 900 }"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'content'">
          <span class="moment-content">{{ record.content }}</span>
        </template>
        <template v-else-if="column.key === 'favors'">
          {{ (record.favors ?? 0).toLocaleString() }}
        </template>
        <template v-else-if="column.key === 'location'">
          <span v-if="record.location">{{ record.location }}</span>
          <span v-else class="muted">-</span>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-badge
            :status="record.status === 'draft' ? 'default' : 'success'"
            :text="CONTENT_STATUS_LABELS[(record.status ?? 'published') as ContentStatus]"
          />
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
      :width="620"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSubmit"
    >
      <a-form layout="vertical" style="margin-top: 16px">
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
            <a-form-item label="点赞数">
              <a-input-number v-model:value="form.favors" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="动态内容" required>
          <a-textarea
            v-model:value="form.content"
            :rows="6"
            placeholder="支持 **加粗** 与 [文本](链接) 轻量标记"
          />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="定位">
              <a-input v-model:value="form.location" placeholder="选填，如 浙江省 杭州市" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态">
              <a-radio-group v-model:value="form.status" button-style="solid">
                <a-radio-button value="published">已发布</a-radio-button>
                <a-radio-button value="draft">草稿</a-radio-button>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.moment-content {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
}

.danger-link {
  color: #cf1322;
}

.muted {
  color: rgba(0, 0, 0, 0.3);
}
</style>
