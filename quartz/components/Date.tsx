/* ==========================================================================
   Date — 日期格式化工具
   ==========================================================================
   不独立渲染，被 ContentMeta / PageList / RecentNotes 等组件调用
   功能：格式化日期显示，从 Frontmatter 中读取日期

   配置：
   - 日期源由 quartz.config.ts 中的 defaultDateType 决定
     ("created" | "modified" | "published")
   - 日期格式由 formatDate 函数控制（可修改 toLocaleDateString 的参数）
   ========================================================================== */
import { GlobalConfiguration } from "../cfg"
import { ValidLocale } from "../i18n"
import { QuartzPluginData } from "../plugins/vfile"

interface Props {
  date: Date
  locale?: ValidLocale
}

export type ValidDateType = keyof Required<QuartzPluginData>["dates"]

export function getDate(cfg: GlobalConfiguration, data: QuartzPluginData): Date | undefined {
  if (!cfg.defaultDateType) {
    throw new Error(
      `Field 'defaultDateType' was not set in the configuration object of quartz.config.ts. See https://quartz.jzhao.xyz/configuration#general-configuration for more details.`,
    )
  }
  return data.dates?.[cfg.defaultDateType]
}

export function formatDate(d: Date, locale: ValidLocale = "en-US"): string {
  return d.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  })
}

export function Date({ date, locale }: Props) {
  return <time datetime={date.toISOString()}>{formatDate(date, locale)}</time>
}
