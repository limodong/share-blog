# share-blog 项目长期记忆

## 工程结构

pnpm monorepo（pnpm 12.10.1，通过 corepack 提供）：

- `apps/web` —— 博客展示端（Vue3 + Vite + UnoCSS + Tailwind），dev 端口 5173
- `apps/admin` —— 管理后台（Vue3 + Vite + Ant Design Vue 4 + Pinia + Router），dev 端口 5174，生产构建 base `/admin/`
- `packages/shared` —— `@blog/shared` 共享包（types / constants / utils / api）
  - **不构建**：两端用 vite alias + tsconfig paths 直接引用其 TS 源码
  - **数据层已全部切到真实接口**（2026-10-14）：`api/blog.ts` 内部改为 axios 调用后端，
    `data/` 目录（种子数据）**已删除**，`index.ts` 不再导出 `./data/*`
  - HTTP 客户端为 axios（`src/api/client.ts`），实例**惰性创建**（`getAxiosInstance()`）
  - 默认契约：成功码 `200`、鉴权头 `satoken`（无 Bearer 前缀）、响应拦截器解包 `{code,message,data}` 并归一化异常为 `ApiError`
  - 对外只导出 `http` 对象（`http.get/post/put/del`）；模块内的 `get/post/put/del` 是私有的，别从外部 import
- 后台演示账号：`admin / admin123`

## 前后端对接（2026-10-14 完成，重要）

**前端已 100% 走接口，无任何 mock**。数据层 `packages/shared/src/api/blog.ts` 的
`postApi` / `momentApi` / `categoryApi` / `dashboardApi` / `authApi` 全部调后端。

### 接口清单（前端消费点 → 后端路由）

| 前端方法 | 后端路由 | 说明 |
| --- | --- | --- |
| `postApi.list` | `GET /article/page` | 分页，参数 `page/pageSize/keyword/category(slug)/status` |
| `postApi.all` | `GET /article/all` | 全量（展示端时间轴），参数 `category/status` |
| `postApi.get` | `GET /article/{id}` | 详情（浏览量 +1） |
| `postApi.create/update/remove` | `POST/PUT/DELETE /article` | 需登录 |
| `momentApi.list/all/create/update/remove` | `/moment/*` | 动态，`page\|all` 公开，写操作需登录 |
| `categoryApi.list` | `GET /category/list` | 带 `count` 统计；同时刷新共享层「运行时分类注册表」 |
| `categoryApi.create/update/remove` | `POST/PUT/DELETE /category` | 需登录；`update/remove` 带 `/{id}` |
| `dashboardApi.stats` | `GET /dashboard/stats` | `{posts,moments,categories,views}` |
| `authApi.login/me/logout` | `/auth/login\|me\|logout` | 登录返回 `tokenValue` |

### 关键约定

- 后端用 **VO 层做字段映射**（`com.limodong.blog.vo`），命名已对齐前端模型：
  `ArticleVO.date/category/views/createdAt/updatedAt`、`MomentVO`、`CategoryVO`、`DashboardVO`
  —— 前端**不需要**再做 `createTime → createdAt` 转换
- 分页统一用 `PageVO{list,total,page,pageSize}`，把 MyBatis-Plus 的 `records/current/size` 转掉了
- `status` 前后端枚举映射：`published=1` / `draft=0`，在后端 `toStatusValue()` 里转
- `article.date`（发布日期）在后端是**独立 `publish_date DATE` 字段**，不是 `create_time` 截取
- 分类在后端是**真实表 `blog_category`**，文章存 `category_id`；前端传 slug，后端 `resolveCategoryId()` 解析
- `application.yml` 有 `jackson.default-property-inclusion: non_null` → VO 里可空字段要显式给空串/0，
  否则字段会从 JSON 里消失（前端按真值判断的地方会踩坑）
- **分类已可在后台增删改**（2026-10-16）：
  - `CategoryVO` 含 `id` / `slug` / `name` / `sortOrder` / `count`；`Category` 类型同步补了可选 `id`/`sortOrder`
  - `categoryApi.real()` 已改为**走后端 `/category/list`**（返回 `Promise<Category[]>`），
    文章编辑器的分类下拉因此能拿到后台新建的分类
  - `categoryApi.all()` 仍返回静态常量 `CATEGORIES`（展示端标签是站点配置）
  - `getCategoryName()` 的解析顺序：**运行时注册表 → 静态 `CATEGORIES` → slug 兜底**。
    注册表由 `registerCategories()` 在 `categoryApi.list()` 成功后被覆盖，
    这样同步的 `getCategoryName()` 也能认出后台新增的分类名
  - 后端规则：slug 唯一（归一化 trim+小写）、不传 `sortOrder` 自动排到末尾、
    **`uncategory` 兜底分类不可删/不可改 slug**、**分类下有文章时拒绝删除**、
    **删除是物理删除**（逻辑删除会让被删行一直占用 `uk_category_slug` 唯一索引）
  - ⚠️ `CategoryServiceImpl` 注入的是 `ArticleMapper` 而非 `ArticleService`，避免循环依赖
- **展示端分类已接到接口**（2026-10-16）：
  - `apps/web/src/stores/blog.ts` 新增 `categories` / `categoryTabs` / `fetchCategories()`；
    `categoryTabs` = `[{slug:'all',name:'全部'}, ...接口分类]`，供 `/blog` 顶部标签用
  - `BlogView` 的标签改为 `v-for="cat in categoryTabs"`，`currentName` 也从 `categoryTabs` 解析；
    页头副标题由写死的「5 个系列 · 118+ 篇」改为 `${categories.length} 个系列 · ${allPosts.length} 篇`，
    分类为空时回退 `SITE_DESC`
  - `PostDetailView` 的 `categoryName` 改为读 store 的 `categories`（**必须用响应式 ref**，
    不能只靠共享层的运行时注册表 —— 那是普通数组，不可响应，会卡在旧值）
  - `fetchCategories()` 失败时回退静态 `REAL_CATEGORIES`，保证标签栏结构不塌

### 环境配置（前端）

- `apps/web/.env.local` 与 `apps/admin/.env.local`（均被 `*.local` gitignore）：
  `VITE_API_TARGET=http://127.0.0.1:8080` → vite 把 `/api` 代理到后端并去掉前缀
- `apps/admin/.env.example` 是模板；web 端也已有对应的 env.d.ts 声明
- 展示端打包体积因引入 axios 从 ~115KB 涨到 ~170KB（预期内）

## 文章内容模型（2026-10-10 起，2026-10-14 修订）

- ~~`Post.link` 语义是**引用链接**（转载/引用来源），**可选**~~ → **2026-10-14 已彻底移除 `link` 字段**，见下方「站外链接策略」
- `Post.content` 是**富文本正文 HTML**，可选；**现在正文是唯一必填项**
- `isRichTextEmpty()` / `richTextToPlainText()` 在 `packages/shared/src/utils`
- 后台编辑器为 **wangEditor 5**（`apps/admin/src/components/RichTextEditor.vue`，v-model 绑 HTML）；
  体积大，在 `PostListView.vue` 里用 `defineAsyncComponent` 按需加载
- 上传类菜单（视频/本地图片上传）需后端接口，暂以 `excludeKeys` 剔除，保留「插入图片(URL)」
- 图片（选择/粘贴/拖拽）自行接管 `@paste.capture` / `@drop.capture` + `SlateTransforms.insertNodes`，
  以 base64 内联（>1600px 压缩、限 5MB）；不要依赖内置粘贴逻辑。代码块内插图片被 `DomEditor.getSelectedNodeByType(editor,'code')` 拦截
- 代码块与语法高亮**均内置**（Prism 已打包在 `@wangeditor/code-highlight` 内，`codeSelectLang` 共 21 种语言），无需插件；
  但**渲染端要自己再高亮一次**，详见下方「文章实时预览与正文渲染」
- ~~展示端目前仍读 `@blog/shared` 静态种子数据，后台写入的文章不会出现在展示端~~
  → **2026-10-14 已打通**：两端都走接口，后台写入的文章/动态展示端可见
- 后台新增/编辑文章走**独立路由页面**（非弹窗）：`posts/new`（`post-create`）、`posts/:id/edit`（`post-edit`），
  页面组件 `apps/admin/src/views/PostEditView.vue`；列表页只负责跳转，不再引入编辑器
- 编辑页二级路由的 meta 约定：`activeMenu`（侧栏高亮用）、`parent`（面包屑父级用），`AdminLayout` 会读取

## 文章实时预览与正文渲染（2026-10-13 起）

- 正文排版**只有一份**：`packages/shared/src/styles/article.css`
  - `.blog-theme` 提供博客主题变量（含 `data-blog-theme='dark'`），`.blog-article` 提供排版；
    两者组合使用 `<div class="blog-theme blog-article">`。样式**全部显式声明尺寸**，
    因为两端 reset 不同（web 有 Tailwind preflight，admin 没有）
  - 内含 Prism token 配色，**不要引 prism 自带主题 CSS**，明暗自动跟随变量
  - admin 通过别名 `@blog/shared/styles/article.css` 引入（`apps/admin/vite.config.ts`）
- 渲染出口是 `ArticleBody.vue`（两端各一份薄壳，**props 契约一致**：`html` / `placeholder`）：
  DOMPurify 清洗 → `v-html` → 代码块高亮
  - `apps/web/src/components/ArticleBody.vue`（2026-10-16 新增）：根节点自带 `blog-theme`，
    `data-blog-theme` 绑 theme store 的 isDark（后台那份靠外部容器提供主题变量）；
    另加了事件委托：点正文图片 → `ui.openPreview()` 复用 ImageModal
  - ⚠️ web 那份的 `SANITIZE_CONFIG` **不能加 `as const`**，否则 dompurify 报 TS2769
    （admin 那份有 `as const`，但一直没被类型检查发现，见下方 typecheck 说明）
- `apps/web/src/utils/prismSetup.ts` + `codeHighlight.ts` 与 admin 侧同款（语言清单一致）
- ⚠️ `apps/web/vite.config.ts` 也必须有 `@blog/shared/styles` 别名，且**排在 `@blog/shared` 之前**，
  否则 `@blog/shared/styles/article.css` 会被前缀命中成 `src/index.ts/styles/article.css`
- **代码块高亮必须自己做**：wangEditor `getHtml()` 存的是
  `<pre><code class="language-x">原始代码</code></pre>`，**不含高亮 span**
  （编辑器里的高亮是 `@wangeditor/code-highlight` 内联的 Prism 在 DOM 上做的）
  - `apps/admin/src/utils/prismSetup.ts` 必须在 `import 'prismjs'` **之前**执行，
    置 `window.Prism.manual = true`，否则 Prism 会在 DOMContentLoaded 全页扫描
  - 语言清单对齐 wangEditor `codeSelectLang`；导入有依赖顺序：`c`→`cpp`、`basic`→`visual-basic`
- 编辑页主区是「编辑 / 分屏 / 预览」三态（`PostEditView.vue`），
  分屏用 flex-grow 比例 + 中缝拖拽；`max-width: 1200px` 以下禁用分屏并退回编辑态
- ⚠️ 坑：wangEditor 在 `setHtml` 后会把归一化后的 HTML 通过 v-model **回写一次**，
  导致刚加载完就误判「未保存」。`PostEditView` 用 150ms「编辑器同步窗口」规避
- admin 新增依赖：`prismjs`、`dompurify`（web 端做详情页时需另装）
- 文章详情页已完成（2026-10-16）：路由 `/blog/post/:id`（name `post-detail`）+ `views/PostDetailView.vue`
  - 时间轴 `PostTimeline` 的文章行是 `<RouterLink :to="/blog/post/${post.id}">`（注意内层容器要 `w-full`）
  - 详情走 `postApi.get(id)`（后端浏览量 +1）；标题加载后覆盖 `document.title`
  - 上一篇/下一篇取自 blog store 的 `allPosts`（倒序），`index-1` 更新、`index+1` 更旧；
    只存在「下一篇」时用 `hidden md:block` 占位 div 保证它落在右列
  - 分类为空（历史数据 `category: ''`）时只显示文案不跳转；非法 id / 404 各有提示分支
  - ⚠️ 类型检查：项目是 solution-style tsconfig，`pnpm typecheck`（`vue-tsc --noEmit`）
    **实际不检查任何文件**；要真检查得跑 `vue-tsc --noEmit -p tsconfig.app.json`
  - 展示端新增依赖 `dompurify` / `prismjs` / `@types/prismjs`；
    PostDetailView 因含 prismjs 多语言单独成 chunk（~108KB / gzip 39KB），路由懒加载不影响首屏

## 站外链接策略（2026-10-14 起，重要约定）

**展示端（apps/web）不再有任何指向站外的链接**，这是用户明确要求。改动覆盖：

- 页面卡片（课程 / 平台专栏 / 成长 / 文档翻译）由 `<a target="_blank">` 改为 `<div>`，不可点击
- 页脚 ICP 备案改纯文本；侧栏「关于我」平台项改纯文本
- `RichText.vue` 的 `[文本](链接)` 语法**降级为纯文本**（只留显示文案，不再产出 `<a>`）
- `PostTimeline` 文章标题为纯文本，外链箭头图标已删除

**已从共享包里删除的字段（改动时注意）**：

- `Post.link`、`PlatformStat.link`、`PostPayload.link` —— 全部移除
- `IconName` 去掉 `'link'` 与 `'arrow'`（`AppIcon.vue` 对应分支也删了）
- `packages/shared/src/api/blog.ts` 关键字搜索不再匹配 `item.link`
- ⚠️ `api/client.ts` 里的 `baseUrl`（如 `https://api.example.com`）是后端地址配置，
  **不是外链，不要一起删**

**后台连带影响**：`PostEditView.vue` 已移除引用链接输入框，文章校验改为「必须填正文」；
`PostListView.vue` 标题不再渲染为外链（「原创 / 引用」标签仍按 `content` 判断，保留）。
接后端时注意：**后端表里若仍有 `link` 字段，前端已不再消费**。

## 展示端页面收敛（2026-10-14 起，重要）

展示端从 7 个页面收敛到 **3 个业务页 + 404**：

| 路由 | 页面 | 状态 |
| --- | --- | --- |
| `/` | HomeView 朋友圈 | 保留 |
| `/blog`、`/blog/:slug` | BlogView 技术文章 | 保留 |
| `/grow` | GrowView 个人成长 | 保留 |
| `/course` | CourseView 付费课程 | **已删** |
| `/translation` | TranslationView 文档翻译 | **已删** |
| `/follow` | FollowView 平台专栏 | **已删** |
| `/sponsors` | SponsorsView 打赏赞助 | **已删** |

- 导航只保留「首页 / 技术文章 / 个人成长」（`AppSidebar.vue` + `FooterNav.vue` 两处都要改）
- 侧栏「关于我」整块及其数据 `platformStats` 已删除；`PlatformStat` 类型也已删除
- 侧栏底部**二维码已删除**（2026-10-14），`apps/web/public/qrcode.svg` 一并删掉
  —— 侧栏现在只剩 Logo + 主题切换 + 主导航
- `IconName` 删掉了 `'vip'` / `'translate'` / `'people'` / `'heart'`（含 `AppIcon.vue` 的 path 分支）
  —— 以后加页面若要复用这几个图标，需重新补回类型与 SVG
- **分类数据（`Category` / `CATEGORIES`）不受影响**，`BlogView` 的分类筛选照常工作
  —— 2026-10-16 起展示端标签已改为读后端 `/category/list`（`CATEGORIES` 常量仅作兜底），
  后台增删分类展示端会同步变化
- `apps/admin` 与这四页无任何关联，无需改动

## 展示端数据源（2026-10-14 起）

- `HomeView`（朋友圈）→ `momentApi.all()`；`BlogView`（文章）→ store `fetchPosts()` → `postApi.all({status:'published'})`
- `apps/web/src/stores/blog.ts` 已是**异步 store**：新增 `fetchPosts(force?)`、`loading`、`error`，
  页面需 `onMounted` 调 `fetchPosts()`，并处理加载中/失败态
- 展示端只在 `main.ts` 里 `configureApi({baseUrl})`，**不注入登录态**（只读接口）
- 展示端页面里的**写死文案**（如 `/blog` 页头「5 个系列 · 118+ 篇」、GrowView 的静态文章数组 count）
  与实际数据已对不上，属于待清理项

## 关联工程：后端服务

- 路径：`D:\lsh\share-blog-server`（独立 git 仓库，非本 monorepo 子目录）
- 技术栈：Spring Boot 3.5.16 + MyBatis-Plus 3.5.16 + Sa-Token 1.46.0 + PostgreSQL 16 + Flyway，JDK 21
- 端口 8080；统一返回体 `Result<T>`（HTTP 恒 200，业务码区分成败）；鉴权用请求头 `satoken`
- 账号：`admin / admin123`（admin 角色）、`demo / demo123`
- **表结构**（Flyway V1–V4）：`sys_user`、`blog_article`（含 `publish_date`/`category_id`）、
  `blog_category`、`blog_moment`；V4 灌入 15 个分类 + 3 篇文章 + 3 条动态
- **接口**：`/auth/register|login|logout|me`、
  `/article/page|all|{id}|POST|PUT|DELETE`、
  `/moment/page|all|{id}|POST|PUT|DELETE`、
  `/category/list`、`/dashboard/stats`、`/user/page`
- 构建：Maven 绿色版在 `C:\Users\88\.workbuddy-ai\tools\apache-maven-3.9.16`，
  需显式 `-s C:\Users\88\.workbuddy-ai\tools\settings.xml`；`JAVA_HOME` 指向 JDK 21
- ⚠️ 本地终端有 `SERVER__PORT` 环境变量会被松散绑定成 `server.port`，启动必须显式指定端口
- ⚠️ 连不上远程 PG（`8.148.29.159:5432`）时可改用 H2 跑：
  用 test scope classpath 启动，并覆盖 `spring.datasource.driver-class-name/url/username/password`
  （H2 在 test scope，jar 里没有，必须走 `mvn` 的 test classpath）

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
- `es5-ext`（wangEditor 间接依赖）postinstall 只打印捐赠提示，同样设为 `false`

## 协作约定

- **改完代码不要自动 git commit**，等用户明确说「提交」再提交
