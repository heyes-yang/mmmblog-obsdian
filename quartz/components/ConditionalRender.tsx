/* ==========================================================================
   ConditionalRender — 条件渲染包装器
   ==========================================================================
   渲染位置：不独立渲染，用于包裹其他组件，控制其显示条件
   功能：根据 condition 函数的返回值，决定是否渲染被包裹的组件

   使用示例（在 quartz.layout.ts 中）：
   Component.ConditionalRender({
     component: Component.Breadcrumbs(),
     condition: (page) => page.fileData.slug !== "index",
   })
   上面表示：面包屑导航不在首页（index）显示，其他页面显示

   配置项：
   - component: 要渲染的组件
   - condition: 接收 props，返回 boolean，决定是否渲染
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

type ConditionalRenderConfig = {
  component: QuartzComponent
  condition: (props: QuartzComponentProps) => boolean
}

export default ((config: ConditionalRenderConfig) => {
  const ConditionalRender: QuartzComponent = (props: QuartzComponentProps) => {
    if (config.condition(props)) {
      return <config.component {...props} />
    }

    return null
  }

  ConditionalRender.afterDOMLoaded = config.component.afterDOMLoaded
  ConditionalRender.beforeDOMLoaded = config.component.beforeDOMLoaded
  ConditionalRender.css = config.component.css

  return ConditionalRender
}) satisfies QuartzComponentConstructor<ConditionalRenderConfig>
