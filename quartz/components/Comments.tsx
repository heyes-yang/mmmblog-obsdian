/* ==========================================================================
   Comments — 评论区（基于 Giscus）
   ==========================================================================
   渲染位置：文章正文之后（afterBody）
   功能：集成 Giscus（基于 GitHub Discussions 的评论系统）
         可在 Markdown 的 Frontmatter 中设置 comments: false 关闭某篇文章的评论

   配置项（在 quartz.layout.ts 中调用时必须配置）：
   - provider: "giscus"     → 目前仅支持 Giscus
   - options.repo           → GitHub 仓库名，格式 "用户名/仓库名"
   - options.repoId         → 仓库 ID（GitHub 中获取）
   - options.category       → Discussions 分类名
   - options.categoryId     → 分类 ID
   - options.mapping        → 映射方式: "url" | "title" | "pathname" 等
   - options.strict         → 严格模式
   - options.reactionsEnabled → 是否启用表情反应
   - options.inputPosition  → 输入框位置: "top" | "bottom"
   - options.lightTheme / darkTheme → 浅色/深色主题名
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
// @ts-ignore
import script from "./scripts/comments.inline"

type Options = {
  provider: "giscus"
  options: {
    repo: `${string}/${string}`
    repoId: string
    category: string
    categoryId: string
    themeUrl?: string
    lightTheme?: string
    darkTheme?: string
    mapping?: "url" | "title" | "og:title" | "specific" | "number" | "pathname"
    strict?: boolean
    reactionsEnabled?: boolean
    inputPosition?: "top" | "bottom"
    lang?: string
  }
}

function boolToStringBool(b: boolean): string {
  return b ? "1" : "0"
}

export default ((opts: Options) => {
  const Comments: QuartzComponent = ({ displayClass, fileData, cfg }: QuartzComponentProps) => {
    // check if comments should be displayed according to frontmatter
    const disableComment: boolean =
      typeof fileData.frontmatter?.comments !== "undefined" &&
      (!fileData.frontmatter?.comments || fileData.frontmatter?.comments === "false")
    if (disableComment) {
      return <></>
    }

    return (
      <div
        class={classNames(displayClass, "giscus")}
        data-repo={opts.options.repo}
        data-repo-id={opts.options.repoId}
        data-category={opts.options.category}
        data-category-id={opts.options.categoryId}
        data-mapping={opts.options.mapping ?? "url"}
        data-strict={boolToStringBool(opts.options.strict ?? true)}
        data-reactions-enabled={boolToStringBool(opts.options.reactionsEnabled ?? true)}
        data-input-position={opts.options.inputPosition ?? "bottom"}
        data-light-theme={opts.options.lightTheme ?? "light"}
        data-dark-theme={opts.options.darkTheme ?? "dark"}
        data-theme-url={
          opts.options.themeUrl ?? `https://${cfg.baseUrl ?? "example.com"}/static/giscus`
        }
        data-lang={opts.options.lang ?? "en"}
      ></div>
    )
  }

  Comments.afterDOMLoaded = script

  return Comments
}) satisfies QuartzComponentConstructor<Options>
