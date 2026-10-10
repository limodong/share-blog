import type { PlatformStat, Post } from '../types'

/**
 * 博客文章种子数据。
 * 展示端直接读取；管理后台首次启动时用它初始化本地数据层。
 */
export const posts: Post[] = [
  // ---- 2026 ----
  { id: 101, title: '资深前端都在用的 9 个调试偏方', date: '2026-03-12', category: 'javascript', link: 'https://juejin.cn/post/7615991290875346996', views: 12480 },
  { id: 102, title: '前端 AI 编程工具选型指南', date: '2026-03-10', category: 'ai', link: 'https://juejin.cn/post/7615791413080006700', views: 9860 },
  { id: 103, title: 'Nano Banana 提示词工程实战', date: '2026-03-08', category: 'nanobanana', link: 'https://juejin.cn/post/7615202491500000001', views: 7420 },
  { id: 104, title: '2026 前端技术趋势展望', date: '2026-03-05', category: 'news', link: 'https://juejin.cn/post/7615060828940000002', views: 15320 },
  { id: 105, title: 'Svelte 5 Runes 深度解析', date: '2026-02-26', category: 'svelte', link: 'https://juejin.cn/post/7612830566880000003', views: 6890 },
  { id: 106, title: 'Solid.js 细粒度响应式原理', date: '2026-02-18', category: 'solid.js', link: 'https://juejin.cn/post/7610791760180000004', views: 5210 },
  { id: 107, title: 'Next.js App Router 最佳实践', date: '2026-02-10', category: 'next.js', link: 'https://juejin.cn/post/7610347058460000005', views: 8340 },
  { id: 108, title: 'React Server Components 到底解决了什么', date: '2026-02-02', category: 'react', link: 'https://juejin.cn/post/7609981234560000006', views: 11270 },
  { id: 109, title: 'TypeScript 5.x 新特性速览', date: '2026-01-22', category: 'typescript', link: 'https://juejin.cn/post/7608765432100000007', views: 9560 },
  { id: 110, title: '大厂前端面试高频题精讲', date: '2026-01-15', category: 'interview', link: 'https://juejin.cn/post/7607654321090000008', views: 20130 },

  // ---- 2025 ----
  { id: 201, title: 'ES6 系列之 let 和 const', date: '2025-11-20', category: 'es6', link: 'https://juejin.cn/post/6844903480105996296', views: 32150 },
  { id: 202, title: 'ES6 系列之箭头函数', date: '2025-11-06', category: 'es6', link: 'https://juejin.cn/post/6844903480126877709', views: 28470 },
  { id: 203, title: 'VuePress 博客搭建指北', date: '2025-10-18', category: 'vuepress', link: 'https://juejin.cn/post/7000000000000000001', views: 16240 },
  { id: 204, title: '李末动答读者问：如何保持高效学习', date: '2025-09-26', category: 'grow', link: 'https://juejin.cn/post/7000000000000000002', views: 13890 },
  { id: 205, title: '李末动答读者问：如何做职业规划', date: '2025-08-14', category: 'grow', link: 'https://juejin.cn/post/7000000000000000003', views: 12530 },
  { id: 206, title: 'Underscore 源码解析：整体架构', date: '2025-07-08', category: 'underscore', link: 'https://juejin.cn/post/6844903493916909582', views: 9740 },
  { id: 207, title: 'JavaScript 深入之从原型到原型链', date: '2025-05-22', category: 'javascript', link: 'https://juejin.cn/post/6844903474212143117', views: 41260 },
  { id: 208, title: 'JavaScript 深入之词法作用域和动态作用域', date: '2025-04-16', category: 'javascript', link: 'https://juejin.cn/post/6844903473570164743', views: 23810 },
  { id: 209, title: '前端资讯：2025 年值得关注的框架', date: '2025-03-09', category: 'news', link: 'https://juejin.cn/post/7000000000000000004', views: 8760 },
  { id: 210, title: '写给小白的 AI 入门指南', date: '2025-02-20', category: 'ai', link: 'https://juejin.cn/post/7000000000000000005', views: 19420 },
  { id: 211, title: '一文读懂 Svelte 的编译时魔法', date: '2025-01-18', category: 'svelte', link: 'https://juejin.cn/post/7000000000000000006', views: 10380 },
  { id: 212, title: '2025 年，我的个人成长总结', date: '2025-01-05', category: 'uncategory', link: 'https://juejin.cn/post/7000000000000000007', views: 22150 },

  // ---- 2024 ----
  { id: 301, title: 'Next.js 系列文章合集（24 篇）', date: '2024-08-26', category: 'next.js', link: 'https://yayujs.com/blog/next.js', views: 18640 },
  { id: 302, title: 'Solid.js 中文文档翻译完成', date: '2024-12-16', category: 'solid.js', link: 'https://solid.yayujs.com/', views: 14270 },
  { id: 303, title: 'Svelte 开发指南：响应式基础', date: '2024-11-09', category: 'svelte', link: 'https://juejin.cn/post/7000000000000000008', views: 9310 },
  { id: 304, title: 'React Hooks 最佳实践', date: '2024-10-15', category: 'react', link: 'https://juejin.cn/post/7000000000000000009', views: 21740 },
  { id: 305, title: 'TypeScript 类型体操入门', date: '2024-09-11', category: 'typescript', link: 'https://juejin.cn/post/7000000000000000010', views: 16820 },
  { id: 306, title: '前端面试：手写 Promise 全解析', date: '2024-07-19', category: 'interview', link: 'https://juejin.cn/post/7000000000000000011', views: 33590 },
  { id: 307, title: 'JavaScript 深入之执行上下文栈', date: '2024-06-13', category: 'javascript', link: 'https://juejin.cn/post/6844903473413038093', views: 25180 },
  { id: 308, title: 'ES6 系列之模板字符串', date: '2024-05-08', category: 'es6', link: 'https://juejin.cn/post/6844903480852750349', views: 14930 },
  { id: 309, title: 'Underscore 源码解析：集合与数组', date: '2024-04-02', category: 'underscore', link: 'https://juejin.cn/post/6844903493916909583', views: 7620 },
  { id: 310, title: '李末动答读者问：如何摆脱内耗', date: '2024-03-06', category: 'grow', link: 'https://juejin.cn/post/7000000000000000012', views: 19370 },
  { id: 311, title: 'VuePress 主题开发指南', date: '2024-02-14', category: 'vuepress', link: 'https://juejin.cn/post/7000000000000000013', views: 8410 },
  { id: 312, title: '2024 年的一些总结', date: '2024-01-01', category: 'uncategory', link: 'https://juejin.cn/post/7000000000000000014', views: 20560 },

  // ---- 2023 ----
  { id: 401, title: 'Next.js 开发指南：从零到一', date: '2023-12-08', category: 'next.js', link: 'https://s.juejin.cn/ds/iSUtCkkL/', views: 17480 },
  { id: 402, title: '前端资讯周报（第 12 期）', date: '2023-10-20', category: 'news', link: 'https://juejin.cn/post/7000000000000000015', views: 6320 },
  { id: 403, title: 'JavaScript 深入之变量对象', date: '2023-09-14', category: 'javascript', link: 'https://juejin.cn/post/6844903473717735431', views: 22940 },
  { id: 404, title: '面试系列：CSS 布局高频题', date: '2023-08-07', category: 'interview', link: 'https://juejin.cn/post/7000000000000000016', views: 28310 },
  { id: 405, title: 'ES6 系列之模拟实现 Symbol', date: '2023-06-28', category: 'es6', link: 'https://juejin.cn/post/6844903481465692174', views: 11260 },
  { id: 406, title: 'Underscore 源码解析：函数与对象', date: '2023-05-16', category: 'underscore', link: 'https://juejin.cn/post/6844903493916909584', views: 7180 },
  { id: 407, title: '李末动答读者问：如何管理时间', date: '2023-04-09', category: 'grow', link: 'https://juejin.cn/post/7000000000000000017', views: 15720 },
  { id: 408, title: 'VuePress 从入门到放弃', date: '2023-02-21', category: 'vuepress', link: 'https://juejin.cn/post/7000000000000000018', views: 9040 },

  // ---- 2022 ----
  { id: 501, title: 'JavaScript 深入之作用域链', date: '2022-12-05', category: 'javascript', link: 'https://juejin.cn/post/6844903473798725639', views: 24170 },
  { id: 502, title: '李末动答读者问：如何提升技术深度', date: '2022-10-18', category: 'grow', link: 'https://juejin.cn/post/7000000000000000019', views: 13650 },
  { id: 503, title: 'ES6 系列之 Promise 实现', date: '2022-08-24', category: 'es6', link: 'https://juejin.cn/post/6844903481474084878', views: 29840 },
  { id: 504, title: '前端面试：浏览器渲染原理', date: '2022-07-12', category: 'interview', link: 'https://juejin.cn/post/7000000000000000020', views: 26730 },
  { id: 505, title: 'Underscore 源码解析：工具函数', date: '2022-05-30', category: 'underscore', link: 'https://juejin.cn/post/6844903493916909585', views: 6910 },
  { id: 506, title: 'VuePress 系列文章（共 33 篇）', date: '2022-03-29', category: 'vuepress', link: 'https://yayujs.com/blog/vuepress', views: 12480 },

  // ---- 2021 ----
  { id: 601, title: 'TypeScript 中文文档翻译心得', date: '2021-12-10', category: 'typescript', link: 'http://ts.yayujs.com', views: 17360 },
  { id: 602, title: 'JavaScript 深入之闭包', date: '2021-11-14', category: 'javascript', link: 'https://juejin.cn/post/6844903475998920711', views: 38520 },
  { id: 603, title: 'ES6 系列之 Set 和 Map', date: '2021-09-26', category: 'es6', link: 'https://juejin.cn/post/6844903482026459143', views: 13940 },
  { id: 604, title: '前端面试：HTTP 与缓存', date: '2021-08-19', category: 'interview', link: 'https://juejin.cn/post/7000000000000000021', views: 25610 },
  { id: 605, title: 'Underscore 源码解析：开篇', date: '2021-07-02', category: 'underscore', link: 'https://juejin.cn/post/6844903493916909581', views: 8250 },
  { id: 606, title: '如何搭建一个前端博客', date: '2021-05-11', category: 'uncategory', link: 'https://juejin.cn/post/7000000000000000022', views: 11470 },
]

/** 侧边栏「关于我」的平台成就 */
export const platformStats: PlatformStat[] = [
  {
    label: '掘金前端领域关注数 Top 1',
    link: 'https://juejin.cn/user/712139234359182/posts',
    icon: 'favor',
  },
  {
    label: 'GitHub 中国区 Top 30',
    link: 'https://wangchujiang.com/github-rank/users.china.html',
    icon: 'favor',
  },
  {
    label: 'Segmentfault Top Writer',
    link: 'https://segmentfault.com/u/yayu',
    icon: 'favor',
  },
]
