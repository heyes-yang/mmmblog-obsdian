/* ==========================================================================
   Body — 页面主体容器
   ==========================================================================
   渲染位置：整个页面内容区（#quartz-body）
   功能：包裹 left/center/right/footer，提供 CSS Grid 容器
         代码复制按钮的脚本和样式也挂在此组件上
   配置：无（仅作为布局容器，不直接配置）
   ========================================================================== */
// @ts-ignore
import clipboardScript from "./scripts/clipboard.inline"
import clipboardStyle from "./styles/clipboard.scss"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const Body: QuartzComponent = ({ children }: QuartzComponentProps) => {
  return <div id="quartz-body">{children}</div>
}

Body.afterDOMLoaded = clipboardScript
Body.css = clipboardStyle

export default (() => Body) satisfies QuartzComponentConstructor
