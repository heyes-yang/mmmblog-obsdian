/* ==========================================================================
   Footer — 页脚
   ==========================================================================
   渲染位置：页面最底部（footer）
   功能：显示 "Powered by Quartz" + 年份 + 自定义链接列表

   配置项（在 quartz.layout.ts 中设置）：
   - links: { "显示名称": "https://链接地址" }
     例如: { Gitee: "https://gitee.com/xxx" }
   ========================================================================== */
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/footer.scss"
import { version } from "../../package.json"
import { i18n } from "../i18n"

interface Options {
  links: Record<string, string>   /* 底部链接列表，key=显示名, value=URL */
}

export default ((opts?: Options) => {
  const Footer: QuartzComponent = ({ displayClass, cfg }: QuartzComponentProps) => {
    const year = new Date().getFullYear()
    const links = opts?.links ?? []
    return (
      <footer class={`${displayClass ?? ""}`}>
        <p>
          {i18n(cfg.locale).components.footer.createdWith}{" "}
          <a href="https://quartz.jzhao.xyz/">Quartz v{version}</a> © {year}
        </p>
        <ul>
          {Object.entries(links).map(([text, link]) => (
            <li>
              <a href={link}>{text}</a>
            </li>
          ))}
        </ul>
      </footer>
    )
  }

  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor
