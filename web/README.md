# 人岗匹配系统 - Web 端

## 项目简介

简历与岗位匹配度智能评估系统。支持上传简历（PDF/DOCX/图片），自动解析并评估匹配度。

## 技术栈

- React 18 + TypeScript
- Vite 6
- Ant Design 5
- PDF.js / Mammoth / Tesseract.js（浏览器端解析）
- Zustand（状态管理）

## 本地开发

```bash
cd web
npm install
npm run dev
```

## 构建

```bash
npm run build
# 构建产物在 dist/ 目录
```

## 部署说明

### 方式一：Zeabur（推荐，国内访问流畅）

1. 将这个项目推送到 GitHub 仓库
2. 访问 https://zeabur.com ，用 GitHub 账号登录
3. 点击 "Create Project" → "Deploy from GitHub"
4. 选择你的仓库
5. 在 Root Directory 中填入 `web`（只部署 web 子目录）
6. Zeabur 会自动检测到 Vite 项目，自动构建和部署
7. 部署完成后，你会获得一个 `*.zeabur.app` 域名，可以直接分享

**Zeabur 的优势：** 国内访问速度快，有免费额度，无需备案。

### 方式二：Cloudflare Pages（全球 CDN，国内也能访问）

1. 将项目推送到 GitHub 仓库
2. 访问 https://dash.cloudflare.com → Workers & Pages → Create → Pages
3. 连接你的 GitHub 仓库
4. Build command: `npm run build`
5. Build output: `dist`
6. Root directory: `web`
7. 部署后 Cloudflare 会提供一个 `*.pages.dev` 域名

### 方式三：GitHub Pages

需配置 GitHub Actions 自动构建，参考 `vite.config.ts` 中 `base: './'` 已配置好相对路径。

## 使用说明

1. 打开网页后，先在设置中配置 AI API（支持 OpenAI 兼容接口）
2. 在左侧添加或编写岗位画像（JD）
3. 在右侧上传简历文件（PDF/DOCX/图片）
4. 点击匹配按钮，系统会自动评估
