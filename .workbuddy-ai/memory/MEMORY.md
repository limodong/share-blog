# share-blog 项目长期记忆

## 工程结构

pnpm monorepo（pnpm 12.10.1，通过 corepack 提供）：

- `apps/web` —— 博客展示端（Vue3 + Vite + UnoCSS + Tailwind），dev 端口 5173
- `apps/admin` —— 管理后台（Vue3 + Vite + Ant Design Vue 4 + Pinia + Router），dev 端口 5174，生产构建 base `/admin/`
- `packages/shared` —— `@blog/shared` 共享包（types / constants / utils / data / api）
  - **不构建**：两端用 vite alias + tsconfig paths 直接引用其 TS 源码
  - 后台数据层目前是 localStorage mock，接真实后端时替换 `packages/shared/src/api/blog.ts` 各方法内部实现即可，签名不变
  - HTTP 客户端为 axios（`src/api/client.ts`），实例**惰性创建**（`getAxiosInstance()`）——若改回模块顶层创建，展示端会被顺带打进 axios（+54KB）
  - 默认契约：成功码 `200`、鉴权头 `satoken`（无 Bearer 前缀）、响应拦截器解包 `{code,message,data}` 并归一化异常为 `ApiError`
- 后台演示账号：`admin / admin123`

## 关联工程：后端服务

- 路径：`D:\lsh\share-blog-server`（独立 git 仓库，非本 monorepo 子目录）
- 技术栈：Spring Boot 3.5.16 + MyBatis-Plus 3.5.16 + Sa-Token 1.46.0 + PostgreSQL 16 + Flyway，JDK 21
- 端口 8080；统一返回体 `Result<T>`（HTTP 恒 200，业务码区分成败）；鉴权用请求头 `satoken`
- 已实现接口：`/auth/register|login|logout|me`、`/article/page|{id}|POST|PUT|DELETE`
- 账号：`admin / admin123`（admin 角色）、`demo / demo123`
- 接真实后端时替换 `packages/shared/src/api/blog.ts` 各方法内部实现（签名不变），
  注意后端字段是下划线转驼峰（`createTime`/`updateTime`/`deleted`），与前端 `createdAt`/`updatedAt` 命名不一致，需做映射

## 环境要点（重要）

- 本机 Node 由 **nvm-windows** 管理：`NVM_HOME=D:\nvm`，`NVM_SYMLINK=D:\Program Files\nodejs`（junction，指向当前激活版本）
- pnpm 由 **corepack 垫片**提供，装在各个 nvm 版本目录下（如 `D:\nvm\v20.19.6\pnpm.CMD`）
- 装/补垫片必须显式指定目录，否则会因 PATH 顺序装错位置：
  ```
  node <corepack.js> enable --install-directory "D:\nvm\<version>" pnpm
  ```
- 切换到未装垫片的 Node 版本后，pnpm 会再次「无法识别」，对该版本重新 enable 即可
- pnpm 12 的依赖构建脚本白名单字段是 `allowBuilds`（写在 `pnpm-workspace.yaml`），`onlyBuiltDependencies` 已失效
- `esbuild` postinstall 只做版本校验，设为 `false` 跳过（二进制由 optionalDependencies 提供）

## 协作约定

- **改完代码不要自动 git commit**，等用户明确说「提交」再提交
