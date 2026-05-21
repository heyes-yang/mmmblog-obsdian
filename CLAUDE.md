# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

基于 Quartz 4 的 Obsidian 博客系统，将 Markdown 笔记构建为静态网站。

## 常用命令

```bash
# 构建并本地预览（开发用）
npm run quartz build --serve

# 仅构建（输出到 public/）
npm run quartz build

# 类型检查 + 代码格式检查
npm run check

# 自动格式化代码
npm run format

# 运行测试
npm test

# 快速构建 + 预览（开发时最常用）
npx quartz build --serve
```

- Node.js >= 22
- 本地预览端口: 8080

## 项目架构

```
content/          ← 博客内容（Obsidian Markdown 笔记）
  index.md        ← 首页
public/           ← 构建输出（可部署的静态文件）
quartz/           ← 框架核心
  bootstrap-cli.mjs  ← CLI 入口
  build.ts           ← 构建流程
  cfg.ts             ← 配置类型定义
  worker.ts          ← 工作线程
  components/        ← UI 组件（Preact + JSX）
  plugins/
    transformers/    ← 内容转换插件（Markdown 处理）
    emitters/        ← 输出生成插件（HTML/XML/资源）
    filters/         ← 内容过滤插件（如移除草稿）
  styles/            ← 全局样式（SCSS）
  util/              ← 工具函数
  cli/               ← CLI 工具（同步/更新等）
  i18n/              ← 国际化
  processors/        ← 额外处理器
quartz.config.ts  ← 站点配置（标题、主题、插件、分析等）
quartz.layout.ts  ← 页面布局配置（组件位置）
```

## 配置体系

- **站点配置** (`quartz.config.ts`): 标题、语言、主题、插件开关、SEO 等
- **布局配置** (`quartz.layout.ts`): 页面组件排列（左右侧栏、先后顺序）
- 插件分为三类: **transformers**（转换内容）、**filters**（过滤内容）、**emitters**（生成输出）

## 内容管理

- 笔记放在 `content/` 目录下，支持 Obsidian Wiki 链接 (`[[链接]]`)
- Frontmatter 支持 `draft: true` 标记草稿
- `ignorePatterns` 配置（在 `quartz.config.ts` 中）可以忽略特定目录
- 图片等资源放在 `content/` 下，使用相对路径引用

## 内容写作规范

- 使用中文写作
- 所有 Markdown 文件放在 `content/` 目录下
- 日期格式支持 Frontmatter 中的 `created`/`modified` 字段
