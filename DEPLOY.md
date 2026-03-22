# 部署上线说明

本项目是纯前端静态站点（`npm run build` 生成 `dist/`），可部署到任意静态托管或容器。

## 一键平台（推荐）

### Vercel

1. 将本仓库推送到 GitHub / GitLab / Bitbucket。
2. 打开 [vercel.com](https://vercel.com) → New Project → 导入仓库。
3. 框架选 **Vite**，Build Command：`npm run build`，Output：`dist`（通常会自动识别）。
4. 部署完成后得到 `https://你的项目.vercel.app`，即可公网访问。

**环境变量**：一般无需设置；若站点在**域名根路径**，保持默认 `base: "/"` 即可。

### Netlify

1. [app.netlify.com](https://app.netlify.com) → Add new site → Import from Git。
2. 仓库根目录即为本项目时，已包含 `netlify.toml`，会自动执行 `npm run build` 并发布 `dist`。

### Cloudflare Pages

1. Cloudflare Dashboard → Workers & Pages → Pages → Connect to Git。
2. Build command：`npm run build`，Build output directory：`dist`，Node 版本 20。

---

## GitHub Pages（项目站 `username.github.io/仓库名/`）

1. 仓库 **Settings → Pages**：Build and deployment 来源选 **GitHub Actions**。
2. 推送 `main`（或 `master`）到远程后，工作流 `.github/workflows/deploy-github-pages.yml` 会自动构建并发布。
3. 构建时已设置 `VITE_BASE=/仓库名/`，与 GitHub Pages 项目站路径一致。

若使用 **用户站**（仓库名为 `username.github.io`，站点在根域名），请把 Workflow 里 `Build` 步骤的环境变量改为：

```yaml
env:
  VITE_BASE: /
```

并重新运行工作流。

---

## Docker（自有服务器 / 云主机）

在项目根目录：

```bash
docker build -t gantt-studio .
docker run -d -p 8080:80 gantt-studio
```

浏览器访问 `http://服务器IP:8080`。

---

## 本地验证生产包

```bash
npm run build
npm run preview
```

默认监听 `http://localhost:4173`，局域网可访问（已在 `vite.config.ts` 中为 `preview` 开启 `host: true`）。
