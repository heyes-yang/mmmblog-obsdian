/* ==========================================================================
   Spacer — 弹性空白
   ==========================================================================
   功能：在 flex 布局中占据剩余空间，将后面的元素推到右侧
   使用场景：在 MobileOnly 中包裹，让移动端搜索栏等元素靠左排列
   配置：无参数
   ========================================================================== */
import { QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

function Spacer({ displayClass }: QuartzComponentProps) {
  return <div class={classNames(displayClass, "spacer")}></div>
}

export default (() => Spacer) satisfies QuartzComponentConstructor
