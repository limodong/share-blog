<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { categoryApi } from '@blog/shared'
import type { Category } from '@blog/shared'

/** 兜底分类：后端不允许删除，也不允许改标识，前端同步禁用这两项操作 */
const FALLBACK_SLUG = 'uncategory'

/** 分类标识校验规则，与后端 CategorySaveRequest 保持一致 */
const SLUG_PATTERN = /^[a-z0-9][a-z0-9._-]*$/

const loading = ref(false)
const rows = ref<Category[]>([])
const keyword = ref('')

/** 分类数量有限，直接本地过滤，不额外加接口 */
const filteredRows = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return rows.value
  return rows.value.filter(
    (item) =>
      item.name.toLowerCase().includes(kw) || item.slug.toLowerCase().includes(kw),
  )
})

const maxCount = computed(() =>
  filteredRows.value.reduce((max, item) => Math.max(max, item.count ?? 0), 1),
)

const columns: TableColumnsType = [
  { title: '分类名称', dataIndex: 'name', key: 'name' },
  { title: 'Slug', dataIndex: 'slug', key: 'slug', width: 180 },
  { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 80, align: 'right' },
  { title: '文章数', dataIndex: 'count', key: 'count', width: 90, align: 'right' },
  { title: '占比', key: 'ratio', width: 200 },
  { title: '操作', key: 'action', width: 130, fixed: 'right' },
]

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    rows.value = await categoryApi.list()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '分类加载失败')
  } finally {
    loading.value = false
  }
}

function handleReset(): void {
  keyword.value = ''
  fetchList()
}

/* ---------------------------- 新增 / 编辑 ---------------------------- */

const modalOpen = ref(false)
const submitting = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  name: '',
  slug: '',
  sortOrder: 0,
})

const modalTitle = computed(() => (editingId.value === null ? '新增分类' : '编辑分类'))
/** 兜底分类的标识被后端锁定，编辑时置灰 */
const slugLocked = computed(() => editingId.value !== null && form.slug === FALLBACK_SLUG)

function openCreate(): void {
  editingId.value = null
  Object.assign(form, { name: '', slug: '', sortOrder: nextSortOrder() })
  modalOpen.value = true
}

function openEdit(record: Category): void {
  editingId.value = record.id ?? null
  Object.assign(form, {
    name: record.name,
    slug: record.slug,
    sortOrder: record.sortOrder ?? 0,
  })
  modalOpen.value = true
}

/** 新增时给个「排到末尾」的默认值，与后端 nextSortOrder() 行为一致 */
function nextSortOrder(): number {
  const max = rows.value.reduce((acc, item) => Math.max(acc, item.sortOrder ?? 0), 0)
  return max + 1
}

function validateForm(): string | null {
  if (!form.name.trim()) return '请输入分类名称'
  const slug = form.slug.trim().toLowerCase()
  if (!slug) return '请输入分类标识（slug）'
  if (!SLUG_PATTERN.test(slug)) {
    return '分类标识只能包含小写字母、数字、点、下划线与短横线，且需以字母或数字开头'
  }
  return null
}

async function handleSubmit(): Promise<void> {
  const invalid = validateForm()
  if (invalid) {
    message.warning(invalid)
    return
  }

  submitting.value = true
  try {
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      sortOrder: Number(form.sortOrder) || 0,
    }

    if (editingId.value === null) {
      await categoryApi.create(payload)
      message.success('新增成功')
    } else {
      await categoryApi.update(editingId.value, payload)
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

function handleDelete(record: Category): void {
  const id = record.id
  if (id === undefined) return

  const count = record.count ?? 0

  Modal.confirm({
    title: '确认删除',
    content:
      count > 0
        ? `「${record.name}」下还有 ${count} 篇文章，请先调整这些文章的分类后再删除。`
        : `确定要删除分类「${record.name}」吗？该操作不可恢复。`,
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    // 分类下还有文章时后端会拒绝，这里直接把按钮禁掉，省一次无效请求
    okButtonProps: { disabled: count > 0 },
    async onOk() {
      await categoryApi.remove(id)
      message.success('删除成功')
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
        v-model:value="keyword"
        placeholder="搜索分类名称 / 标识"
        allow-clear
        style="width: 260px"
      >
        <template #prefix><search-outlined /></template>
      </a-input>

      <a-button @click="handleReset">
        <template #icon><reload-outlined /></template>
        重置
      </a-button>

      <span class="toolbar-spacer" />

      <a-button type="primary" @click="openCreate">
        <template #icon><plus-outlined /></template>
        新增分类
      </a-button>
    </div>

    <a-table
      :data-source="filteredRows"
      :columns="columns"
      :loading="loading"
      :pagination="false"
      :scroll="{ x: 900 }"
      row-key="slug"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <span>{{ record.name }}</span>
          <a-tag
            v-if="record.slug === FALLBACK_SLUG"
            color="orange"
            :bordered="false"
            class="fallback-tag"
          >
            兜底
          </a-tag>
        </template>
        <template v-else-if="column.key === 'slug'">
          <a-tag>{{ record.slug }}</a-tag>
        </template>
        <template v-else-if="column.key === 'sortOrder'">
          {{ record.sortOrder ?? 0 }}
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
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a @click="openEdit(record)">编辑</a>
            <a
              v-if="record.slug !== FALLBACK_SLUG"
              class="danger-link"
              @click="handleDelete(record)"
            >
              删除
            </a>
            <span v-else class="muted">不可删除</span>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:open="modalOpen"
      :title="modalTitle"
      :confirm-loading="submitting"
      :width="520"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSubmit"
    >
      <a-form layout="vertical" style="margin-top: 16px">
        <a-form-item label="分类名称" required>
          <a-input
            v-model:value="form.name"
            :maxlength="50"
            placeholder="展示给读者的名称，如 React 系列"
            allow-clear
          />
        </a-form-item>

        <a-form-item label="分类标识（slug）" required>
          <a-input
            v-model:value="form.slug"
            :maxlength="50"
            :disabled="slugLocked"
            placeholder="用于链接 /blog/:slug，如 react"
            allow-clear
          />
          <template #extra>
            <template v-if="slugLocked">
              兜底分类的标识被系统占用，不可修改。
            </template>
            <template v-else>
              仅支持小写字母、数字、点、下划线与短横线，保存时会自动转小写。
            </template>
          </template>
        </a-form-item>

        <a-form-item label="排序值">
          <a-input-number v-model:value="form.sortOrder" :min="0" style="width: 100%" />
          <template #extra>数值越小越靠前。</template>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.fallback-tag {
  margin-left: 8px;
}

.danger-link {
  color: #cf1322;
}

.muted {
  color: rgba(0, 0, 0, 0.3);
}
</style>
