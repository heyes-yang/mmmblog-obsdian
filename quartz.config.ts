import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "莫莫绵的博客",
    pageTitleSuffix: " - 莫莫绵",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "zh-CN",
    baseUrl: "momomian.online",
    ignorePatterns: ["private", "templates", ".obsidian", "语录.md"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Zen Maru Gothic",
        body: "Zen Maru Gothic",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#f7f3ee",
          lightgray: "#e8e0d4",
          gray: "#bcae9c",
          darkgray: "#5c5346",
          dark: "#3d3529",
          secondary: "#7ba89c",
          tertiary: "#e8a87c",
          highlight: "rgba(200, 220, 180, 0.25)",
          textHighlight: "#fff23688",
        },
        darkMode: {
          light: "#1f2620",
          lightgray: "#2f3a2f",
          gray: "#6b7a68",
          darkgray: "#d4cfc8",
          dark: "#f0ebe0",
          secondary: "#7ec8a0",
          tertiary: "#f0b27a",
          highlight: "rgba(126, 200, 160, 0.15)",
          textHighlight: "#b3aa0288",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
