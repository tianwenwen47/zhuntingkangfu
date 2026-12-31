# 患者端静态网站

此目录用于 GitHub Pages 部署。

部署方法

1. 将 `index.html` 和 `言语香蕉图.jpg` 上传到 GitHub 仓库根目录。
2. 在仓库设置中打开 Pages。
3. 选择 `Deploy from a branch`。
4. 选择 `main` 分支和 `/root` 目录。
5. 保存后等待 GitHub Pages 发布。

注意

患者资料和训练记录目前保存在浏览器本地。GitHub Pages 本身不能运行 Node.js 后端，所以 DeepSeek 月度计划和详细方案接口需要另外部署 `deepseek-server.cjs`。

后端部署完成后，在 `index.html` 中找到：

```js
const API_BASE=(window.DEEPSEEK_API_BASE||'').replace(/\/$/,'');
```

将其改成：

```js
const API_BASE='https://你的后端域名';
```

后端必须支持 `/api/deepseek`，并设置 `DEEPSEEK_API_KEY` 环境变量。

如果不使用 Render，可以使用 Cloudflare Workers。仓库中的 `cloudflare-worker.js` 已经准备好。创建 Worker 后，将该文件粘贴到 Worker 编辑器，在 Settings 的 Variables and Secrets 中添加 `DEEPSEEK_API_KEY`，然后复制 Worker 地址填入 `index.html` 的 `API_BASE`。
