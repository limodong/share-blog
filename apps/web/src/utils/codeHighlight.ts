/**
 * 代码块语法高亮（展示端渲染用）
 *
 * 背景：wangEditor 的 `getHtml()` 产出的代码块是
 *   <pre><code class="language-xxx">原始代码</code></pre>
 * 不含任何高亮 span（编辑器里看到的高亮，是 @wangeditor/code-highlight 内联的
 * Prism 在 DOM 上实时处理的），所以渲染端必须自己高亮一次。
 *
 * 语言清单与后台 `apps/admin/src/utils/codeHighlight.ts` 保持一致，
 * 保证编辑器里能选的语言，在展示端都能正确高亮。
 *
 * 配色不引 prism 自带主题，统一由 @blog/shared 的 article.css 定义，
 * 这样明暗主题能跟着博客变量走。
 */
// 必须放在最前面：先把 Prism.manual 置为 true，再加载 Prism 本体
import './prismSetup'
import Prism from 'prismjs'

// 注意导入顺序：被依赖的语言要先于依赖它的语言加载
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-csharp'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-go'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-ruby'
import 'prismjs/components/prism-swift'
import 'prismjs/components/prism-php'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-lua'
import 'prismjs/components/prism-groovy'
import 'prismjs/components/prism-markdown'
import 'prismjs/components/prism-basic'
import 'prismjs/components/prism-visual-basic'

/** 少量别名，保证手写 HTML 里的常见写法也能命中 */
const LANGUAGE_ALIASES: Record<string, string> = {
  html: 'markup',
  js: 'javascript',
  ts: 'typescript',
  sh: 'bash',
  shell: 'bash',
}

/**
 * 高亮 root 下所有 `<pre><code class="language-xxx">`。
 *
 * 实现是「读 textContent → 重写 innerHTML」，所以重复调用不会叠加 span，
 * 可以安全地在每次内容变更后整体跑一遍。
 * 未识别的语言保持原样（按纯文本展示），不会抛错。
 */
export function highlightCodeBlocks(root: ParentNode | null | undefined): void {
  if (!root) return

  const blocks = root.querySelectorAll<HTMLElement>('pre > code[class*="language-"]')

  blocks.forEach((block) => {
    const matched = /language-([\w-]+)/.exec(block.className)
    if (!matched) return

    const key = LANGUAGE_ALIASES[matched[1]] ?? matched[1]
    const grammar = Prism.languages[key]
    if (!grammar) return

    block.innerHTML = Prism.highlight(block.textContent ?? '', grammar, key)
  })
}
