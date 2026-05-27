# Codex / AI Agent 项目工作规范

本文件是 Codex 及其他 AI 编码代理进入本仓库后的第一入口。它只保留最高优先级规则、执行流程和文档索引；详细工程规范已拆分到 `docs/` 目录。

## 1. 必读文档

按以下顺序阅读：

1. `docs/requirements.md`：项目需求说明书，定义产品目标、功能范围、数据模型和验收标准。
2. `AGENTS.md`：AI agent 项目级工作入口，即当前文件。
3. `docs/engineering.md`：工程实现规范，包括后端、前端、数据、模型和数据库规则。
4. `docs/testing.md`：测试策略、必跑命令、完成定义和项目验收清单。
5. `docs/release.md`：分支、提交、PR、自动化等级、权限边界和发布要求。
6. `docs/github-setup.md`：GitHub 分支保护、Secrets 和自动 PR 试跑建议。
7. `docs/codex-rollout.md`：Codex 自动开 PR 闭环的低风险 issue 路线。
8. `docs/implementation-plan.md`：分阶段研发实施计划，用于把需求拆成可执行 issue。
9. `docs/phase-0-completion.md`：Phase 0 本地收尾、验证证据和平台侧待办。

按任务需要补充阅读：

- `docs/traceability.md`：Notion 源需求到本地文档的覆盖矩阵。
- `docs/api.md`：P0/P1 API 边界、请求响应和错误约定。
- `docs/data-model.md`：五层数据架构、核心表和字段约束。
- `docs/modeling.md`：ELO、Dixon-Coles、赔率校准、PRUS/ECI 和评估规范。
- `docs/implementation-plan.md`：阶段目标、依赖、验收门槛和推荐 issue 批次。
- `docs/phase-0-completion.md`：当前工程底座完成状态和 GitHub 接入待办。

如果用户的最新指令、Issue/PR 描述、`docs/requirements.md`、本文件和 `docs/` 规范出现冲突，按“信息优先级”章节处理。

## 2. 项目使命

构建并维护一个数据驱动的 2026 世界杯预测与竞猜平台。

MVP 必须优先支持：

- 浏览全部 104 场比赛赛程。
- 展示带可解释概率的比赛预测。
- 用户注册与登录。
- 开球前提交竞猜。
- 开球时自动锁定竞猜。
- 赛后自动计分。
- 排行榜。
- 面向运营的后台管理工具。
- 数据质量检查与基础告警。

本平台是非现金积分制竞猜游戏。不得提供投注、下注、返奖、博彩交易或任何赌博功能。

## 3. 信息优先级

在本仓库工作时，按以下优先级判断需求：

1. 当前任务中用户的最新指令。
2. Issue 或 PR 描述及验收标准。
3. `docs/requirements.md` 项目需求说明书。
4. 本 `AGENTS.md` 工作入口。
5. `docs/engineering.md`、`docs/testing.md`、`docs/release.md`。
6. 现有代码、测试、数据库迁移和 CI。
7. 明确写出的假设。

如果需求之间存在冲突，并且可能影响数据完整性、合规、安全、计分或预测历史记录，必须先停止并向用户确认，再继续实现。

## 4. 项目硬约束

除非用户明确改变产品方向，否则 agent 必须遵守以下约束：

- 2026 世界杯赛制为 48 支球队、104 场比赛、12 个小组，小组名为 A-L。
- 小组赛晋级规则为每组前 2 名加 8 个成绩最好的第三名。
- 小组赛比赛的 `group_name` 必须为 A-L；淘汰赛比赛应为空或 null。
- MVP 仅支持非现金积分制竞猜。
- 赔率可以用于模型校准和信息展示，但产品中不得包含投注链接或下注流程。
- 预测和用户竞猜必须在开球时冻结。
- 已冻结的赛前预测不得在开球后被覆盖。
- 赛后工作可以新增结果、计分、审计和复盘，但不得改写历史预测快照。
- 所有用于预测的模型特征必须带有 `cutoff_time`，以防止数据穿越。
- 外部数据必须记录数据来源、抓取时间、必要的数据授权说明，以及估算数据的置信度。
- XGBoost、LightGBM、PRUS/ECI 作为主模型特征、MLflow、Airflow 和高级模拟不属于 P0，除非用户明确重新排序优先级。

## 5. 默认 Agent 工作流

对于每个非简单任务，遵循以下循环：

1. 理解任务。
   - 阅读相关 issue、用户请求、`docs/requirements.md` 和必要的 `docs/` 规范。
   - 识别受影响模块和验收标准。
   - 当歧义会带来风险时，在改代码前写明假设和风险。

2. 检查现有实现。
   - 优先使用快速搜索工具，例如 `rg` 和 `rg --files`。
   - 阅读相邻代码、测试、迁移、API schema 和文档。
   - 在引入新抽象前，优先遵循现有模式。

3. 规划变更。
   - 计划必须聚焦当前请求。
   - 优先采用小而完整的纵向切片，并配套测试。
   - 避免无关重构。

4. 实现。
   - 必要时同步更新代码、schema、测试和文档。
   - 遵循 `docs/engineering.md`。
   - 除非任务明确要求，否则保持公开 API 不变。

5. 验证。
   - 先运行与变更最相关的最小检查。
   - 再运行受影响区域所需的完整检查。
   - 遵循 `docs/testing.md`。
   - 不得声称某个命令通过，除非它确实运行并通过。

6. 汇报或交付。
   - 总结改了什么。
   - 列出验证命令和结果。
   - 说明风险、跳过的检查和后续事项。
   - 涉及提交、PR 或发布时遵循 `docs/release.md`。

## 6. 当前仓库状态

当前仓库处于工程基础设施初始化阶段，核心内容包括：

- `README.md`
- `docs/requirements.md`
- `AGENTS.md`
- `docs/engineering.md`
- `docs/testing.md`
- `docs/release.md`
- `docs/traceability.md`
- `docs/api.md`
- `docs/data-model.md`
- `docs/modeling.md`
- `docs/implementation-plan.md`
- `backend/`
- `frontend/`
- `docker-compose.yml`
- `Makefile`
- `.github/`

文档类变更至少应执行：

```bash
git diff --check
```

涉及代码的变更应优先使用 `Makefile` 中的统一命令：

```bash
make lint
make typecheck
make test
make build
make ci
```

## 7. 任务输入模板

为 AI agent 创建或细化 issue 时，使用以下结构：

```md
## 任务目标
用一句话说明要达成的结果。

## 背景
说明为什么要做，以及涉及哪些模块。

## 需求
- 需求 1
- 需求 2
- 需求 3

## 验收标准
- [ ] 覆盖成功路径测试
- [ ] 覆盖失败路径测试
- [ ] 数据或 schema 变更已记录
- [ ] lint 通过
- [ ] typecheck 通过
- [ ] 测试通过
- [ ] 构建通过

## 技术约束
- 除非有明确理由，否则不引入新依赖
- 除非明确要求，否则不修改现有 API
- 遵循现有代码风格

## 参考文件
- `path/to/file`
- `path/to/test`
```

如果任务没有提供验收标准，agent 应推断一个最小验收清单，并在实现前说明。只有当合理假设可能造成产品、数据、合规或安全风险时，才需要向用户提问。

## 8. 最终回复格式

任务结束时，按以下格式汇报：

```md
摘要：
- 改了什么

验证：
- `command`: 通过
- `command`: 失败/跳过，并说明原因

备注：
- 风险、假设或后续事项
```

最终回复应简洁。除非用户要求，否则不要粘贴大段命令输出。

## 9. 本文件维护规则

以下情况应更新 `AGENTS.md` 或对应 `docs/` 文档：

- 项目新增真实的安装、测试或构建命令。
- 引入或修改 CI。
- 架构发生变化。
- 新增合规或数据源规则。
- 团队调整自动化等级策略。
- 某类 agent 反复出错，说明规范缺失。

本规范体系应保持实用且可执行。优先写清晰命令、具体规则和可测试验收标准，避免泛泛建议。
