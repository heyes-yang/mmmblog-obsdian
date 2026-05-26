import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

/* ==========================================================================
   布局配置文件 — 决定每个页面显示哪些组件以及它们的位置
   ==========================================================================
   修改指引：
   - sharedPageComponents: 所有页面共享的内容（head/header/footer）
   - defaultContentPageLayout: 单篇文章页面（如 content/xxx.md）
   - defaultListPageLayout: 列表页面（标签页、文件夹页等）
   - 每个区域（beforeBody/left/right）是一个数组，按顺序排列组件
   - 添加组件：import 后在对应数组中添加即可
   - 移除组件：从数组中删除对应行
   - ConditionalRender 包裹的组件仅在满足 condition 时显示
   ========================================================================== */

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],                                    // 页头区域（当前为空）
  afterBody: [],                                 // 文章下方区域（当前为空）
  footer: Component.Footer({
    links: {
      Gitee: "https://gitee.com/mo_mo_yang/mmmblog-obsdian",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  /* 文章标题上方区域 — 按从上到下的顺序排列 */
  beforeBody: [
    Component.Quotes(),                          // 顶部语录条（固定定位，不影响后续元素）
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),         // 面包屑导航（首页隐藏）
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),        // 文章标题（首页隐藏）
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta(),         // 发布日期/标签（首页隐藏）
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.TagList(),             // 标签列表（首页隐藏）
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.AnimalCrossingHero(),               // 动森风格 hero 横幅
    Component.ConditionalRender({
      component: Component.RecentNotes({ limit: 5, showTags: false }),  // 最新文章列表（仅首页）
      condition: (page) => page.fileData.slug === "index",
    }),
  ],

  /* 左侧栏 — 从上到下排列 */
  left: [
    Component.PageTitle(),                        // 博客标题 "莫莫绵的博客"
    Component.MobileOnly(Component.Spacer()),     // 手机端弹性间距
    Component.Flex({
      components: [
        {
          Component: Component.Search(),          // 搜索框
          grow: true,
        },
        { Component: Component.Darkmode() },      // 深色模式切换
        { Component: Component.ReaderMode() },    // 阅读模式切换
      ],
    }),
    Component.Explorer(),                         // 文件目录树
  ],

  /* 右侧栏 — 从上到下排列 */
  right: [
    Component.VideoProfile(),                     // INFJ 老头视频头像（自定义组件）
    Component.Graph(),                            // 知识图谱
    Component.Backlinks(),                        // 反向链接
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Quotes(),
    Component.Breadcrumbs(),
    Component.ArticleTitle(),
    Component.ContentMeta(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    Component.Explorer(),
  ],
  right: [Component.VideoProfile()],
}
