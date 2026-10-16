/**
 * @blog/shared —— 博客共享层
 *
 * 展示端（apps/web）与管理后台（apps/admin）共同依赖：
 * - types：领域模型
 * - constants：站点信息、分类、状态文案
 * - utils：日期格式化、分组、分页等纯函数
 * - api：HTTP 客户端与业务数据层（全部走后端接口）
 */

export * from './types'
export * from './constants'
export * from './utils'
export * from './api/client'
export * from './api/blog'
