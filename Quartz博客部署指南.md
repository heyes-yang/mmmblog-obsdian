# Quartz 博客系统部署指南

基于 [Quartz 4](https://quartz.jzhao.xyz/) 搭建博客，使用 Gitee 管理代码，免费部署上线。

---

## 目录

1. [项目初始化与结构整理](#1-项目初始化与结构整理)
2. [Quartz 基础配置](#2-quartz-基础配置)
3. [创建 Gitee 仓库并推送](#3-创建-gitee-仓库并推送)
4. [部署方案](#4-部署方案)
   - [方案 A：Vercel 自动部署（推荐）](#方案-avercel-自动部署推荐)
   - [方案 B：Gitee Pages 手动部署](#方案-bgitee-pages-手动部署)
   - [方案 C：GitHub Actions 构建 + 同步部署](#方案-cgithub-actions-构建--同步部署)
5. [日常发布流程](#5-日常发布流程)
6. [常见问题 FAQ](#6-常见问题-faq)

---
 

### 1.5 验证项目能正常构建

```bash
npm install
npx quartz build --serve
```

浏览器打开 `http://localhost:8080` 查看效果。

---

 


 
---

## 6. 常见问题 FAQ

### Q1: Gitee Pages 构建 Quartz 失败怎么办？

Gitee Pages 的构建环境较老，可能不支持 Quartz 所需的 Node.js 22+。推荐使用**提交 public 目录**的方式（见方案 B 的备选方法）。

### Q2: 如何在 Obsidian 中预览博客样式？

可以在 Obsidian 中使用「URL Scheme」的方式预览，或者在 Obsidian 的社区插件中搜索相关预览工具。

也可以直接在 Quartz 的本地服务器中预览（`npx quartz build --serve`）。

### Q3: 如何忽略某些文件不发布？

在 `quartz.config.ts` 中配置 `ignorePatterns`：

```ts
ignorePatterns: ["private", "templates", ".obsidian", "draft"],
```

在 `content/` 目录下创建 `private/` 或 `draft/` 文件夹，其中的文件不会被发布。

另外，在 Markdown 文件的 Frontmatter 中设置 `draft: true` 也可以让该文件不被发布。

### Q4: 如何绑定自定义域名？

- **Vercel**：在项目 Settings → Domains 中添加域名（免费）
- **Gitee Pages**：需要升级为 Gitee Pages Pro（付费）

### Q5: Obsidian wiki 链接能正常显示吗？

Quartz 原生支持 Obsidian 的 Wiki 链接格式（`[[链接]]`），通过 `ObsidianFlavoredMarkdown` 插件实现。默认已启用，无需额外配置。

### Q6: 如何加速 Vercel 在国内的访问？

可以使用以下方案（均涉及额外费用或配置）：
- 配置 Vercel 的自定义域名 + 国内 CDN（如阿里云 CDN）
- 使用 Cloudflare 的 Smart Routing
- 直接使用方案 B 的 Gitee Pages

### Q7: 图片资源怎么处理？

- 将图片放在 `content/` 目录下的合适位置
- Quartz 的 `Assets` 插件会自动处理资源文件
- 建议在 `content/` 下建一个 `images/` 或 `assets/` 目录统一存放图片
- 在 Markdown 中使用相对路径引用：`![](./images/example.png)`

### Q8: 如何添加 RSS 订阅？

Quartz 默认开启了 RSS 生成（`ContentIndex` 插件中的 `enableRSS: true`），构建后会在 `public/` 下生成 `index.xml` 文件。

---

## 推荐的工作流总结

```
┌─────────────────────────────────────────────────┐
│               Obsidian 知识库                     │
│         (E:\知识库\个人知识库\)                    │
│                                                   │
│  写笔记 → 整理 → 标记成熟内容                      │
└─────────────────┬───────────────────────────────┘
                  │ 复制成熟笔记
                  ▼
┌─────────────────────────────────────────────────┐
│            博客 content 目录                      │
│         (E:\知识库\mmmblog\content\)              │
│                                                   │
│  修改 Frontmatter → 调整链接 → 本地预览           │
└─────────────────┬───────────────────────────────┘
                  │ git push
                  ▼
┌─────────────────────────────────────────────────┐
│              Gitee 仓库                           │
│                                                   │
│  代码托管 + 版本管理                              │
└────────┬────────────────────────┬───────────────┘
         │                        │
         ▼                        ▼
┌──────────────┐      ┌──────────────────────┐
│  Vercel      │      │  Gitee Pages          │
│  自动部署    │      │  手动更新             │
│  xxx.vercel  │      │  用户名.gitee.io      │
│  .app        │      │  /仓库名              │
└──────────────┘      └──────────────────────┘
```
