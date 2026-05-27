# Phase 0 收尾记录

本文档记录 Phase 0「工程底座」在本地仓库中的完成情况、验证证据和仍需在 GitHub 平台侧完成的事项。阶段拆分和后续计划见 `docs/implementation-plan.md`。

## 1. 收尾结论

截至 2026-05-28，Phase 0 的本地工程底座已完成，可以作为后续 Codex 分阶段研发的起点。

本地已具备：

- 项目入口文档：`README.md`
- AI agent 工作规范：`AGENTS.md`
- 需求、工程、测试、发布、API、数据模型、预测模型和阶段计划文档：`docs/`
- 后端最小 FastAPI 骨架：`backend/`
- 前端最小 React/Vite 骨架：`frontend/`
- 统一命令入口：`Makefile`
- 本地服务编排：`docker-compose.yml`
- GitHub Actions CI 配置：`.github/workflows/ci.yml`
- Issue 模板和 PR 模板：`.github/ISSUE_TEMPLATE/`、`.github/pull_request_template.md`

当前不能在本地单方面完成的外部项：

- GitHub remote 尚未配置。
- `main` 分支保护尚未能在 GitHub 上验证。
- 3-5 个真实 Codex 自动 PR 闭环尚未运行。

因此，Phase 0 状态定义为：

- 本地工程底座：完成。
- GitHub 平台接入：待完成。
- 自动 PR 闭环试跑：待完成。

## 2. 验证证据

2026-05-28 已运行以下命令：

```bash
git diff --check
docker compose config
make ci
```

结果：

- `git diff --check` 通过。
- `docker compose config` 通过。
- `make ci` 通过。

`make ci` 覆盖内容：

- 后端 `ruff check` 通过。
- 后端 `mypy app tests` 通过。
- 后端 `pytest` 通过，当前 1 个测试通过。
- 前端 `eslint` 通过。
- 前端 `tsc -b` 通过。
- 前端 `vitest run` 通过，当前 2 个测试通过。
- 前端 `vite build` 通过。

## 3. Phase 0 验收清单

| 验收项 | 状态 | 说明 |
| --- | --- | --- |
| `README.md` 完整入口 | 已完成 | 包含项目目标、技术栈、启动命令、目录结构和 Codex 流程。 |
| `AGENTS.md` 项目级规范 | 已完成 | 包含 agent 必读文档、硬约束、工作流、禁止事项和输出格式。 |
| 需求与技术文档 | 已完成 | `docs/requirements.md`、`docs/api.md`、`docs/data-model.md`、`docs/modeling.md` 等已建立。 |
| 分阶段研发计划 | 已完成 | `docs/implementation-plan.md` 已拆分 Phase 0-9。 |
| 后端最小骨架 | 已完成 | FastAPI app、配置、健康检查和测试已具备。 |
| 前端最小骨架 | 已完成 | Vite/React/TypeScript 页面、测试和构建链路已具备。 |
| 统一本地命令 | 已完成 | `make lint`、`make typecheck`、`make test`、`make build`、`make ci` 已可运行。 |
| Docker Compose 配置 | 已完成 | PostgreSQL、Redis、backend、frontend 服务配置可解析。 |
| CI 配置 | 已完成 | GitHub Actions backend/frontend job 已建立。 |
| Issue/PR 模板 | 已完成 | feature、bug、task 和 PR 模板已建立。 |
| GitHub remote | 待完成 | 当前 `git remote -v` 为空，需要连接远端仓库。 |
| GitHub 分支保护 | 待完成 | 需要在 GitHub 仓库设置中按 `docs/github-setup.md` 配置。 |
| Codex 自动 PR 试跑 | 待完成 | 需在 remote、权限和分支保护配置后执行。 |

## 4. 平台侧待办

在进入长期的 Codex 自动 PR 工作流前，需要完成：

1. 创建或选择 GitHub 仓库。
2. 配置 `origin` remote。
3. 推送 `main` 分支。
4. 按 `docs/github-setup.md` 配置 `main` 分支保护。
5. 如后续 CI 或部署需要，配置 GitHub Secrets。
6. 按 `docs/codex-rollout.md` 创建并执行 3-5 个低风险 issue。
7. 每个试跑 PR 合并后，回到本文档更新试跑结果。

## 5. 推荐试跑 Issue

优先使用以下低风险 issue 验证自动 PR 闭环：

1. 验证后端健康检查闭环。
2. 验证前端占位页闭环。
3. 新增数据库迁移骨架。
4. 补充 API 文档占位。
5. 新增数据质量脚本占位。

详细 issue 描述见 `docs/codex-rollout.md`。

## 6. Phase 1 启动条件

建议在以下条件满足后启动 Phase 1「赛事基础数据」：

- 本地 `make ci` 持续通过。
- `docker compose config` 持续通过。
- GitHub remote 已配置，或者用户明确接受先以本地分支方式推进。
- 对 GitHub 分支保护、PR 模板和 CI 检查的状态已有明确记录。
- Phase 1 的首批 issue 从 `docs/implementation-plan.md` 中拆出，并写清验收标准。
