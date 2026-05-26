/* ==========================================================================
   Header — 页头容器（目前未使用）
   ==========================================================================
   渲染位置：.page-header 的最顶部
   功能：包裹 sharedPageComponents.header 中的组件
         当前博客没有配置 header 组件（header: []），所以不会渲染任何内容
   配置：在 quartz.layout.ts 的 sharedPageComponents.header 中添加组件
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const Header: QuartzComponent = ({ children }: QuartzComponentProps) => {
  return children.length > 0 ? <header>{children}</header> : null
}

Header.css = `
header {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 2rem 0;
  gap: 1.5rem;
}

header h1 {
  margin: 0;
  flex: auto;
}
`

export default (() => Header) satisfies QuartzComponentConstructor
