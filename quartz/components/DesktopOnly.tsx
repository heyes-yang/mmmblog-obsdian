/* ==========================================================================
   DesktopOnly — 桌面端仅显示包装器
   ==========================================================================
   功能：包裹一个组件，使其仅在桌面端（≥1200px）显示，移动端隐藏
   使用示例（在 quartz.layout.ts 中）：
   Component.DesktopOnly(Component.TableOfContents())
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

export default ((component: QuartzComponent) => {
  const Component = component
  const DesktopOnly: QuartzComponent = (props: QuartzComponentProps) => {
    return <Component displayClass="desktop-only" {...props} />
  }

  DesktopOnly.displayName = component.displayName
  DesktopOnly.afterDOMLoaded = component?.afterDOMLoaded
  DesktopOnly.beforeDOMLoaded = component?.beforeDOMLoaded
  DesktopOnly.css = component?.css
  return DesktopOnly
}) satisfies QuartzComponentConstructor<QuartzComponent>
