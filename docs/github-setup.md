# GitHub 设置指南

本文档记录仓库在 GitHub 上需要手动配置的保护规则。Codex 可以创建 PR，但默认不应自动合并。

## 1. 分支保护

建议保护 `main` 分支：

- 禁止直接 push 到 `main`。
- 要求 PR 后才能合并。
- 要求至少 1 名 reviewer 审核。
- 要求 GitHub Actions `CI / Backend` 通过。
- 要求 GitHub Actions `CI / Frontend` 通过。
- 禁止 force push。
- 合并前要求分支与 base 保持最新。

## 2. Secrets

在 GitHub repository secrets 中配置生产或 CI 需要的密钥，不要提交到仓库：

- `JWT_SECRET`
- `DATABASE_URL`
- `REDIS_URL`
- `API_FOOTBALL_KEY`
- `ODDS_API_KEY`
- `SENTRY_DSN`

## 3. Codex 自动 PR 试跑建议

先使用低风险 issue 跑通闭环：

1. 新增或修改文档。
2. 新增后端健康检查测试。
3. 新增前端占位组件测试。
4. 新增数据库迁移骨架。
5. 修复 lint 或 typecheck 小问题。

每个 PR 都应包含：

- 清晰摘要。
- 实际运行的验证命令。
- 风险说明。
- 跳过检查的原因。
