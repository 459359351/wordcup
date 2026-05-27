# Codex 自动 PR 闭环试跑路线

本文档给出从当前仓库状态出发，逐步跑通“Codex 自动开 PR”的低风险 issue 路线。

完整阶段化研发计划见 `docs/implementation-plan.md`。本文只负责自动 PR 闭环的试跑路线。

Phase 0 本地收尾状态见 `docs/phase-0-completion.md`。当前仓库若尚未配置 GitHub remote，则本文中的 PR 闭环只能作为下一步平台接入清单，不能在本地单独完成。

## 1. 目标状态

让 Codex 能稳定执行以下闭环：

```text
Issue
  ↓
读取需求与验收标准
  ↓
创建 codex/* 分支
  ↓
修改代码与测试
  ↓
运行 make ci
  ↓
提交 commit
  ↓
创建 PR
  ↓
等待 GitHub Actions
  ↓
修复 CI 失败
  ↓
输出验收报告
  ↓
人工 review / merge
```

## 2. 前置条件

- GitHub remote 已配置。
- `main` 分支已启用保护规则，见 `docs/github-setup.md`。
- GitHub Actions CI 已能在 PR 上运行。
- Codex 具备创建分支、提交、推送和创建 PR 的权限。
- 真实密钥只放在 GitHub Secrets 或本地 `.env`，不得提交。

## 3. 第一批低风险 Issue

### Issue 1：验证后端健康检查闭环

目标：

- 保持 `GET /health` 行为稳定。
- 增加一个后端测试，验证响应结构和状态码。

验收标准：

- `cd backend && uv run pytest` 通过。
- `cd backend && uv run ruff check .` 通过。
- PR 描述包含验证结果。

### Issue 2：验证前端占位页闭环

目标：

- 调整首页 MVP 文案或新增一个小型状态组件。
- 增加或更新 Vitest 测试。

验收标准：

- `cd frontend && npm test` 通过。
- `cd frontend && npm run build` 通过。
- PR 描述包含截图或文字说明。

### Issue 3：新增数据库迁移骨架

目标：

- 新增最小 `teams` 表迁移。
- 字段可先包含 `team_id`、`name`、`nation_code`、`confederation`。

验收标准：

- 迁移文件可被 Alembic 识别。
- 不引入业务代码大改。
- PR 说明回滚方式。

### Issue 4：补充 API 文档占位

目标：

- 完善 `docs/api.md` 中一个 P0 模块的请求、响应和错误约定。
- 确保相关接口任务能从文档直接拆分。

验收标准：

- `git diff --check` 通过。
- 文档链接从 `README.md` 可达。

### Issue 5：新增数据质量脚本占位

目标：

- 在 `scripts/` 下新增一个只读检查脚本入口。
- 先输出待实现检查项，不连接真实外部服务。

验收标准：

- 脚本可运行。
- 不需要外部 API key。
- 文档说明后续检查项。

## 4. 扩大范围的条件

只有当前 3-5 个低风险 issue 跑顺后，再进入更高风险模块：

- 用户注册登录。
- 竞猜提交与锁定。
- 赛后计分。
- 排行榜。
- 预测快照。
- 数据导入。
- 管理后台。

扩大范围前应确认：

- CI 稳定。
- PR 模板被实际使用。
- Codex 能正确修复 CI 失败。
- 人工 review 能发现并反馈关键问题。
- 规范文档中缺失的规则已补齐。

下一步进入 `docs/implementation-plan.md` 的 Phase 1：赛事基础数据。
