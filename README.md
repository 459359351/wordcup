# 2026 世界杯竞猜平台

这是一个数据驱动的 2026 世界杯预测与积分竞猜平台。项目目标是在世界杯开赛前交付可运营 MVP：用户可以查看赛程和预测、提交非现金积分竞猜、在赛后自动计分，并通过排行榜参与朋友间的趣味竞争。

详细需求说明见 [docs/requirements.md](docs/requirements.md)，AI agent 工作规范见 [AGENTS.md](AGENTS.md)。

## 当前状态

当前仓库处于工程基础设施初始化阶段，已包含：

- 项目需求说明书：`docs/requirements.md`
- AI agent 工作入口：`AGENTS.md`
- 工程、测试、发布规范：`docs/`
- Notion 到本地文档追踪矩阵：`docs/traceability.md`
- API、数据模型和预测模型细化文档：`docs/api.md`、`docs/data-model.md`、`docs/modeling.md`
- 分阶段研发实施计划：`docs/implementation-plan.md`
- Phase 0 收尾记录：`docs/phase-0-completion.md`
- Codex 自动 PR 试跑路线：`docs/codex-rollout.md`
- 最小后端骨架：`backend/`
- 最小前端骨架：`frontend/`
- 统一命令入口：`Makefile`
- 本地编排：`docker-compose.yml`
- CI 与 Issue/PR 模板：`.github/`

Phase 0 的本地工程底座已完成，验证记录见 [docs/phase-0-completion.md](docs/phase-0-completion.md)。GitHub remote、分支保护和真实自动 PR 闭环需要在远端仓库配置后继续完成。

## 技术栈

- 后端：FastAPI、SQLAlchemy、Alembic、PostgreSQL、pytest、ruff、mypy
- 前端：React、Vite、TypeScript、Vitest、Testing Library、ESLint、Tailwind CSS
- 基础设施：Docker Compose、Redis、GitHub Actions

## 前置条件

- Python 3.12 或更高版本。
- `uv`，用于后端依赖管理。
- Node.js 22.13+，CI 使用 Node 22。
- npm 10 或更高版本。
- Docker Desktop 或兼容的 Docker Compose 环境。

如本机 `uv` 安装在 `~/.local/bin`，根目录 `Makefile` 已自动把该目录加入命令执行 PATH。

## 快速开始

复制环境变量模板：

```bash
cp .env.example .env
```

安装依赖：

```bash
make setup
```

启动本地服务：

```bash
make dev
```

运行检查：

```bash
make lint
make typecheck
make test
make build
```

运行完整本地 CI：

```bash
make ci
```

## 常用命令

```bash
make setup       # 安装前后端依赖
make lint        # 后端 ruff + 前端 ESLint
make typecheck   # 后端 mypy + 前端 tsc
make test        # 后端 pytest + 前端 vitest
make build       # 前端生产构建
make ci          # lint + typecheck + test + build
make dev         # docker compose 启动本地依赖和服务
make down        # 停止本地服务
```

## 目录结构

```text
wordcup/
├── AGENTS.md
├── README.md
├── backend/
├── frontend/
├── docs/
│   ├── requirements.md
│   ├── traceability.md
│   ├── api.md
│   ├── data-model.md
│   ├── modeling.md
│   ├── phase-0-completion.md
│   └── implementation-plan.md
├── infra/
├── scripts/
├── .github/
├── docker-compose.yml
└── Makefile
```

## 核心约束

- 2026 世界杯赛制为 48 支球队、104 场比赛、12 个小组，组名 A-L。
- 本平台仅支持非现金积分竞猜，不提供下注、投注、返奖或博彩功能。
- 预测和用户竞猜必须在开球时冻结。
- 已冻结的赛前预测不得在赛后覆盖。
- 所有预测特征必须带 `cutoff_time`，防止数据穿越。

## Codex 自动研发流程

推荐以低风险 issue 逐步跑通闭环：

1. 读取 issue 和验收标准。
2. 创建 `codex/<scope>-<short-description>` 分支。
3. 修改代码并补测试。
4. 运行 `make ci`。
5. 提交并创建 PR。
6. 等待 GitHub Actions。
7. 根据 CI 日志修复失败。
8. 输出验收报告，等待人工 review 和 merge。
