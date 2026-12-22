# joe-rq.github.io

有些急性子（Joe-rq）的个人主页，线上地址：<https://joe-rq.github.io>

## 结构

纯静态单页，零构建、零第三方依赖：

- `index.html` — 页面内容与语义结构
- `style.css` — 样式（支持浅色 / 深色主题，默认跟随系统）
- `script.js` — 主题切换、动态效果暂停、页脚年份与导航当前区块高亮（纯渐进增强，禁用 JS 页面完整可读）
- `assets/` — 自托管的公开实验图与项目对比图（均取自本人公开仓库，无客户与内部数据）

字体通过非阻塞方式加载 Google Fonts（`Space Grotesk` / `JetBrains Mono` / `Noto Serif SC`），网络不可达时自动回退到系统字体（`Songti SC` / `SF Mono` 等），不阻塞首屏。
- `.nojekyll` — 跳过 Jekyll 处理，GitHub Pages 直接发布根目录静态文件

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 部署

推送到 `main` 分支根目录即由 GitHub Pages 自动发布。

## 内容口径维护原则

- 简历与个人事实以私有仓库 `ai-personal-os` 的 `agent-self/个人简历真相源.md` 与 `refs/career-evidence/EV-*.md` 证据卡为唯一正本。
- 只写 `public` 证据的已公开内容，以及 `anonymous_public` 证据卡「公开边界」明确允许的匿名表述（不写公司内部规模数字、客户名、平台名、内部工具代号）。
- 公开网页不放手机号、不放含手机号的简历 PDF，不写私有仓库项目与未公开竞赛成绩。
