/**
 * Prism 初始化开关
 *
 * Prism 默认会在 DOMContentLoaded 时扫描整个文档并高亮所有代码块，
 * 这与 wangEditor 自带的代码高亮（@wangeditor/code-highlight）重复，
 * 也会把编辑器内容一起重扫一遍。
 *
 * Prism 在自身脚本执行时会读取 `window.Prism.manual`，所以这里必须在
 * `import 'prismjs'` 之前执行 —— 见 `utils/codeHighlight.ts` 的导入顺序。
 */
const globalScope = window as unknown as { Prism?: { manual?: boolean } }

globalScope.Prism = globalScope.Prism ?? {}
globalScope.Prism.manual = true
