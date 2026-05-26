/* ==========================================================================
   Flex — 弹性布局容器
   ==========================================================================
   功能：将多个组件排列在一行/一列中，支持 flex 布局参数
   使用示例（在 quartz.layout.ts 中）：
   Component.Flex({
     components: [
       { Component: Component.Search(), grow: true },
       { Component: Component.Darkmode() },
     ],
   })

   配置项：
   - direction: "row" | "column" → 排列方向
   - wrap: "nowrap" | "wrap"     → 是否换行
   - gap: "1rem"                 → 间距
   - components: 数组，每个元素可配置：
     - Component: 要渲染的组件
     - grow: true → 该组件是否撑满剩余空间
     - shrink: true/false → 是否允许收缩
     - basis: "auto" → flex-basis
     - order: 0 → 排列顺序
     - align: "center" | "start" | "end" | "stretch" → 垂直对齐
     - justify: "center" | "start" | "end" | "between" | "around" → 水平对齐
   ========================================================================== */
import { concatenateResources } from "../util/resources"
import { classNames } from "../util/lang"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

type FlexConfig = {
  components: {
    Component: QuartzComponent
    grow?: boolean
    shrink?: boolean
    basis?: string
    order?: number
    align?: "start" | "end" | "center" | "stretch"
    justify?: "start" | "end" | "center" | "between" | "around"
  }[]
  direction?: "row" | "row-reverse" | "column" | "column-reverse"
  wrap?: "nowrap" | "wrap" | "wrap-reverse"
  gap?: string
}

export default ((config: FlexConfig) => {
  const Flex: QuartzComponent = (props: QuartzComponentProps) => {
    const direction = config.direction ?? "row"
    const wrap = config.wrap ?? "nowrap"
    const gap = config.gap ?? "1rem"

    return (
      <div
        class={classNames(props.displayClass, "flex-component")}
        style={`flex-direction: ${direction}; flex-wrap: ${wrap}; gap: ${gap};`}
      >
        {config.components.map((c) => {
          const grow = c.grow ? 1 : 0
          const shrink = (c.shrink ?? true) ? 1 : 0
          const basis = c.basis ?? "auto"
          const order = c.order ?? 0
          const align = c.align ?? "center"
          const justify = c.justify ?? "center"

          return (
            <div
              style={`flex-grow: ${grow}; flex-shrink: ${shrink}; flex-basis: ${basis}; order: ${order}; align-self: ${align}; justify-self: ${justify};`}
            >
              <c.Component {...props} />
            </div>
          )
        })}
      </div>
    )
  }

  Flex.afterDOMLoaded = concatenateResources(
    ...config.components.map((c) => c.Component.afterDOMLoaded),
  )
  Flex.beforeDOMLoaded = concatenateResources(
    ...config.components.map((c) => c.Component.beforeDOMLoaded),
  )
  Flex.css = concatenateResources(...config.components.map((c) => c.Component.css))
  return Flex
}) satisfies QuartzComponentConstructor<FlexConfig>
