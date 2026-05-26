/* ==========================================================================
   ArticleTitle — 文章标题
   ==========================================================================
   渲染位置：.page-header > .popover-hint（文章标题上方区域，beforeBody）
   功能：从 Frontmatter 中读取 title 字段并显示为 h1 标题
   配置：无额外参数，标题在 Markdown 文件的 Frontmatter 中设置
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

const ArticleTitle: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  const title = fileData.frontmatter?.title
  if (title) {
    return <h1 class={classNames(displayClass, "article-title")}>{title}</h1>
  } else {
    return null
  }
}

ArticleTitle.css = `
.article-title {
  margin: 2rem 0 0 0;
}
`

export default (() => ArticleTitle) satisfies QuartzComponentConstructor
