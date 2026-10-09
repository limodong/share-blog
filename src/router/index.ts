import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/blog',
    name: 'blog',
    component: () => import('@/views/BlogView.vue'),
    meta: { title: '技术文章' },
  },
  {
    path: '/blog/:slug',
    name: 'blog-category',
    component: () => import('@/views/BlogView.vue'),
    meta: { title: '技术文章' },
  },
  {
    path: '/course',
    name: 'course',
    component: () => import('@/views/CourseView.vue'),
    meta: { title: '付费课程' },
  },
  {
    path: '/grow',
    name: 'grow',
    component: () => import('@/views/GrowView.vue'),
    meta: { title: '个人成长' },
  },
  {
    path: '/translation',
    name: 'translation',
    component: () => import('@/views/TranslationView.vue'),
    meta: { title: '文档翻译' },
  },
  {
    path: '/follow',
    name: 'follow',
    component: () => import('@/views/FollowView.vue'),
    meta: { title: '平台专栏' },
  },
  {
    path: '/sponsors',
    name: 'sponsors',
    component: () => import('@/views/SponsorsView.vue'),
    meta: { title: '打赏赞助' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面未找到' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} | 李末动的博客` : '李末动的博客'
})

export default router
