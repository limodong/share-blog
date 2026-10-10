import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '仪表盘' },
      },
      {
        path: 'posts',
        name: 'posts',
        component: () => import('@/views/PostListView.vue'),
        meta: { title: '文章管理' },
      },
      {
        path: 'posts/new',
        name: 'post-create',
        component: () => import('@/views/PostEditView.vue'),
        meta: {
          title: '新增文章',
          activeMenu: 'posts',
          parent: { title: '文章管理', path: '/posts' },
        },
      },
      {
        path: 'posts/:id/edit',
        name: 'post-edit',
        component: () => import('@/views/PostEditView.vue'),
        meta: {
          title: '编辑文章',
          activeMenu: 'posts',
          parent: { title: '文章管理', path: '/posts' },
        },
      },
      {
        path: 'moments',
        name: 'moments',
        component: () => import('@/views/MomentListView.vue'),
        meta: { title: '动态管理' },
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/views/CategoryListView.vue'),
        meta: { title: '分类管理' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面未找到', public: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (!to.meta.public && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isLoggedIn) {
    return { name: 'dashboard' }
  }
  return true
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} | 博客管理后台` : '博客管理后台'
})

export default router
