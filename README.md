# 大问题

项目地址：https://github.com/kanshao2077/da-wenti

一个“好奇心日记”工具，用来记录每天的问题、答案、追问和思考。

它不是纯静态网页，而是 Next.js 全栈应用：前端页面之外，还包含 `/api/*` 服务端接口、Supabase 数据读写，以及 Coze 相关的搜索和 LLM 能力。

## 它能做什么

- 记录每天的问题和回答。
- 查看每日统计和连续记录情况。
- 收藏问题。
- 生成追问、总结和探索内容。
- 导出分享卡片。
- 通过 Supabase 保存数据。

## 部署说明

这个项目不适合部署到 GitHub Pages。

原因很直接：GitHub Pages 只能托管静态文件，不能运行 Next.js API 路由。这个项目大量依赖 `/api/questions`、`/api/stats`、`/api/analyze`、`/api/followup` 等服务端接口。如果强行上 GitHub Pages，页面可能能打开，但核心功能会 404 或不可用。

适合的部署平台是 Vercel、Netlify 或其他能运行 Next.js 服务端函数的平台。

## 本地运行

项目要求使用 pnpm。

```bash
npx pnpm install --prefer-frozen-lockfile
npx pnpm run dev
```

默认开发服务端口由脚本控制，一般是 `5000`。

## 构建

```bash
npx pnpm run build
```

构建成功只代表源码能通过 Next.js 生产构建，不代表它能被 GitHub Pages 完整托管。

## 环境变量

API 和数据存储依赖 Supabase：

```bash
COZE_SUPABASE_URL=
COZE_SUPABASE_ANON_KEY=
```

Coze 搜索和 LLM 能力依赖运行环境提供的 Coze 配置。脱离 Coze 环境部署时，需要确认目标平台能提供这些能力或替换相关 API 实现。

## 来源

这个项目来自 Coze/扣子导出的源码包。
