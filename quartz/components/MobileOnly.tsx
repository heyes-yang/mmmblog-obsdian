/* ==========================================================================
   MobileOnly — 移动端仅显示包装器
   ==========================================================================
   功能：包裹一个组件，使其仅在移动端（≤800px）显示，桌面端隐藏
   使用示例（在 quartz.layout.ts 中）：
   Component.MobileOnly(Component.Spacer())
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

export default ((component: QuartzComponent) => {
  const Component = component
  const MobileOnly: QuartzComponent = (props: QuartzComponentProps) => {
    return <Component displayClass="mobile-only" {...props} />
  }

  MobileOnly.displayName = component.displayName
  MobileOnly.afterDOMLoaded = component?.afterDOMLoaded
  MobileOnly.beforeDOMLoaded = component?.beforeDOMLoaded
  MobileOnly.css = component?.css
  return MobileOnly
}) satisfies QuartzComponentConstructor<QuartzComponent>
