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

## 1. 项目初始化与结构整理

### 1.1 将 Quartz 文件提升到项目根目录

目前 Quartz 文件在 `E:\知识库\mmmblog\quartz-4\` 子目录下，需要将其内容移到 `mmmblog` 根目录：

```bash
cd /e/知识库/mmmblog

# 将 quartz-4 下所有内容（包括隐藏文件）移到当前目录
mv quartz-4/* quartz-4/.* . 2>/dev/null || true

# 删除空目录
rmdir quartz-4

# 清理 git（因为之前是从 GitHub 克隆的，需要重新初始化）
rm -rf .git
```

### 1.2 初始化 Git

```bash
git init
git add .
git commit -m "chore: 初始化 Quartz 博客项目"
```

### 1.3 创建 content 目录

```bash
mkdir -p content
```

在 `content/` 下创建首页：

```bash
cat > content/index.md << 'EOF'
---
title: "我的博客"
---

# 欢迎来到我的博客

这里记录我的技术学习与思考。

## 最近文章

- ...
EOF
```

### 1.4 配置 .gitignore

```bash
cat > .gitignore << 'EOF'
node_modules/
public/
.DS_Store
*.local
EOF
```

### 1.5 验证项目能正常构建

```bash
npm install
npx quartz build --serve
```

浏览器打开 `http://localhost:8080` 查看效果。

---

## 2. Quartz 基础配置

编辑 `quartz.config.ts` 文件，修改以下配置项：

```ts
const config: QuartzConfig = {
  configuration: {
    pageTitle: "你的博客名称",          // 站点标题
    pageTitleSuffix: " - 博客",         // 浏览器标题后缀
    enableSPA: true,
    enablePopovers: true,
    locale: "zh-CN",                    // 设为中文
    baseUrl: "你的用户名.gitee.io",     // Gitee Pages 域名（后面会创建）
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",        // 日期来源：modified/created/published
    theme: {
      // ... 可以自定义主题颜色
    },
  },
  // ...
}
```

> **注意**：`baseUrl` 先填 Gitee Pages 的默认域名（如 `用户名.gitee.io/仓库名`），如果不确定可以先留空，部署后再修改。

### 修改布局

编辑 `quartz.layout.ts` 可以调整页面布局，例如修改页脚的链接：

```ts
footer: Component.Footer({
  links: {
    "Gitee": "https://gitee.com/你的用户名/仓库名",
    "关于我": "/about",
  },
}),
```

---

## 3. 创建 Gitee 仓库并推送

### 3.1 在 Gitee 上创建仓库

1. 登录 [Gitee](https://gitee.com)
2. 点击右上角 **+** → **新建仓库**
3. 填写仓库信息：
   - **仓库名称**：如 `mmmblog`（建议与本地目录同名）
   - **路径**：自动生成
   - **仓库介绍**：可选
   - **是否开源**：公开（Pages 服务需要公开仓库）
   - **初始化仓库**：**不勾选**任何初始化选项（因为我们已有本地仓库）
4. 点击 **创建**

### 3.2 关联并推送到 Gitee

```bash
# 添加远程仓库
git remote add origin https://gitee.com/你的用户名/mmmblog.git

# 推送到 Gitee
git branch -M main
git push -u origin main
```

### 3.3 （可选）同步推送到 GitHub

如果想用 Vercel 自动部署，需要将代码也同步到 GitHub：

1. 在 [GitHub](https://github.com) 创建同名空仓库（不要初始化）
2. 添加 GitHub 远程并推送：

```bash
git remote add github https://github.com/你的用户名/mmmblog.git
git push -u github main
```

> 也可以设置 Gitee 的镜像同步功能（仓库 → 管理 → 仓库镜像设置），自动同步到 GitHub。

---

## 4. 部署方案

### 方案 A：Vercel 自动部署（推荐）

**优点**：推送代码自动部署，无需手动操作  
**缺点**：Vercel 在国内访问速度一般

#### 步骤

1. **注册/登录 Vercel**
   - 访问 [vercel.com](https://vercel.com)
   - 使用 GitHub 账号登录（推荐）

2. **导入仓库**
   - 点击 **Add New...** → **Project**
   - 选择你在 GitHub 上的博客仓库
   - 如果找不到，可能需要调整 GitHub App 的仓库权限

3. **配置项目**
   - Framework Preset：选择 **Other**
   - Root Directory：`./`（默认）
   - Build Command：`npx quartz build`
   - Output Directory：`public`
   - 点击 **Environment Variables** 可以添加环境变量（非必需）

4. **部署**
   - 点击 **Deploy**
   - 等待部署完成（约 1-2 分钟）
   - 部署成功后，你会获得一个 `xxx.vercel.app` 的域名

#### 后续更新

以后每次推送代码到 GitHub（或 Gitee镜像同步到 GitHub），Vercel 会自动重新构建并部署。

---

### 方案 B：Gitee Pages 手动部署

**优点**：国内访问速度极快  
**缺点**：免费版每次更新需要手动点击部署

#### 步骤

1. **确保仓库是公开的**
   - Gitee Pages 免费版仅支持公开仓库

2. **进入 Gitee Pages**
   - 打开仓库页面 → 选择 **服务** → **Gitee Pages**

3. **开启 Pages 服务**
   - **部署分支**：`main`
   - **部署目录**：`/`（根目录）
   - 点击 **启动**

4. **等待首次部署**
   - Gitee 会在后端运行 `npx quartz build` 并部署 `public` 目录
   - 部署完成后，你会获得 `用户名.gitee.io/仓库名` 的访问地址

   > **注意**：Older Gitee Pages 不支持自定义构建命令，它会自动检测项目类型。如果直接部署不成功，可以采用下面的**构建后提交 public 目录**的方式：

#### 如果直接部署失败，改用提交构建产物方式

```bash
# 构建
npx quartz build

# 创建 deploy 分支（只包含 public 目录内容）
cd public
git init
git checkout -b pages
git add .
git commit -m "deploy: 更新博客内容"
git remote add origin https://gitee.com/你的用户名/mmmblog.git
git push -f origin pages

# 回到项目目录
cd ..
```

然后在 Gitee Pages 设置中：
- **部署分支**：`pages`
- **部署目录**：`/`
- 点击 **更新**

这样就只用部署纯静态文件，避免构建失败的问题。

#### 更新步骤

- 内容变更后，执行 `npx quartz build`
- 提交 public 目录到 pages 分支并推送
- 打开 Gitee Pages 页面，点击 **更新** 按钮

---

### 方案 C：GitHub Actions 自动构建 + 手动 Gitee Pages

结合 GitHub 的免费 CI 和 Gitee 的国内加速。

#### 步骤

1. **在项目根目录创建 GitHub Actions 配置文件**

`.github/workflows/deploy.yml`：

```yaml
name: Build Quartz and Deploy

on:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install Dependencies
        run: npm ci

      - name: Build Quartz
        run: npx quartz build

      - name: Deploy to Gitee Pages branch
        run: |
          cd public
          git init
          git config user.name "GitHub Actions"
          git config user.email "actions@github.com"
          git add .
          git commit -m "deploy: ${{ github.sha }}"
          git remote add gitee https://${{ secrets.GITEE_TOKEN }}@gitee.com/你的用户名/mmmblog.git
          git push -f gitee HEAD:pages
```

2. **在 GitHub 仓库设置中添加 Secrets**
   - 访问 Gitee → 设置 → **私人令牌** → 生成一个新令牌
   - 访问 GitHub 仓库 → **Settings** → **Secrets and variables** → **Actions**
   - 添加 `GITEE_TOKEN` 变量，值为上一步生成的令牌

3. **在 Gitee Pages 中设置**
   - 部署分支：`pages`
   - 部署目录：`/`
   - 每次推送后，在 Gitee Pages 页面点击 **更新**

> 此方案的进阶版本还可以用 GitHub Actions 自动调用 Gitee Pages API 触发更新（但 Gitee 免费版 API 有限制）。

---

## 5. 日常发布流程

### 写博客 → 发布上线

```bash
# 1. 从 Obsidian 知识库复制成熟笔记到 content 目录
#    手动复制或使用脚本

# 2. 在本地预览
npx quartz build --serve

# 3. 提交代码
git add content/
git commit -m "feat: 添加新文章-xxx"

# 4. 推送到 Gitee（以及 GitHub）
git push origin main
git push github main    # 如果有配置的话

# 5. 部署
# 方案A (Vercel)：自动部署，无需操作
# 方案B (Gitee Pages)：打开 Gitee Pages 页面，点击"更新"
# 方案C (GitHub Actions)：打开 Gitee Pages 页面，点击"更新"
```

### 快捷部署脚本

在项目根目录创建 `deploy.sh`（针对方案 B）：

```bash
#!/bin/bash
# 构建并发布到 Gitee Pages

echo "🔨 构建博客..."
npx quartz build

echo "📦 提交构建产物..."
cd public
git add .
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M')"
git push -f origin pages
cd ..

echo "✅ 构建完成，请前往 Gitee Pages 点击"更新"按钮"
echo "   https://gitee.com/你的用户名/mmmblog/pages"
```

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
