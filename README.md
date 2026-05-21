# mmmblog-obsdian

#### 介绍
配合obsdian+cluade打造个人博客

#### 软件架构
软件架构说明


#### 安装教程

1.   下载quartz
git clone https://github.com/jackyzha0/quartz.git 
2.  初始化
cd quartz
npm i
npx quartz create


如果不是使用git clone下载的，需要初始化一下git
git init
git remote add origin https://github.com/jackyzha0/quartz.git
git remote add upstream https://github.com/jackyzha0/quartz.git
 

## 使用腾讯云EdgeOne page部署
1、创建项目 
2、部署绑定gitee代码
1. **核对项目信息**：
    - 检查你的 **项目名称**、**加速区域** (全球可用区) 和 **生产分支** (`master`)，这几个配置都没有问题，可以保持原样。
2. **修改输出目录**：
    - 在“构建设置”部分，将 **输出目录** 从 `dist` 或 `build` **改为 `public`。这是最关键的一步，它告诉平台去哪里找最终生成的网站文件。
3. **修改构建命令**：
    - 将 **构建命令** 从默认的 `npm run build` 或类似的命令，**改为 `npx quartz build`**。请注意，`npx` 是运行 Quartz 的正确方式。
4. **安装命令**：
    - 保持 **安装命令** 为 `npm install` 即可。这个命令会根据 `package.json` 文件安装所有依赖，是正确的。
5. **根目录**：
    - 保持 **根目录** 设置为 `/`，这是默认的工作路径，通常不需要改动。

部署地址：https://console.cloud.tencent.com/edgeone/pages/project/pages-rudyq7wbtvuf/deployments

#### 使用说明

1.  启动命令
npx quartz build --serve
 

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
腾讯云会自动检测变更部署

```

### 图片资源怎么处理？

- 将图片放在 `content/` 目录下的合适位置
- Quartz 的 `Assets` 插件会自动处理资源文件
- 建议在 `content/` 下建一个 `images/` 或 `assets/` 目录统一存放图片
- 在 Markdown 中使用相对路径引用：`![](./images/example.png)`

#### 参与贡献

1.  Fork 本仓库
2.  新建 Feat_xxx 分支
3.  提交代码
4.  新建 Pull Request


#### 特技

1.  使用 Readme\_XXX.md 来支持不同的语言，例如 Readme\_en.md, Readme\_zh.md
2.  Gitee 官方博客 [blog.gitee.com](https://blog.gitee.com)
3.  你可以 [https://gitee.com/explore](https://gitee.com/explore) 这个地址来了解 Gitee 上的优秀开源项目
4.  [GVP](https://gitee.com/gvp) 全称是 Gitee 最有价值开源项目，是综合评定出的优秀开源项目
5.  Gitee 官方提供的使用手册 [https://gitee.com/help](https://gitee.com/help)
6.  Gitee 封面人物是一档用来展示 Gitee 会员风采的栏目 [https://gitee.com/gitee-stars/](https://gitee.com/gitee-stars/)
