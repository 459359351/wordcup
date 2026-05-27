# Notion 到本地文档追踪矩阵

本文档用于检查 Notion 原始规划与本地文档之间的覆盖关系，避免需求在拆分后丢失、重复或互相矛盾。

## 1. 来源文档

| Notion 文档 | 本地承接文档 | 覆盖状态 |
| --- | --- | --- |
| 2026 世界杯竞猜平台 · 项目规划 | `docs/requirements.md`、`README.md`、`AGENTS.md` | 已覆盖 |
| 可行性评估与优化建议 | `docs/requirements.md`、`docs/engineering.md`、`docs/release.md` | 已覆盖 |
| 数据模型 · 七大数据域与数据库设计 | `docs/data-model.md`、`docs/requirements.md` | 已覆盖 |
| 预测模型 · 影响因子分析与建模方案 | `docs/modeling.md`、`docs/requirements.md` | 已覆盖 |
| 产品路线图 · MVP 规划与开发节奏 | `docs/requirements.md`、`docs/codex-rollout.md` | 已覆盖 |
| 分阶段研发拆分 | `docs/implementation-plan.md`、`docs/codex-rollout.md` | 已覆盖 |
| 技术架构 · 选型与风险清单 | `README.md`、`docs/engineering.md`、`docs/testing.md`、`docs/release.md` | 已覆盖 |

## 2. 关键决策映射

| Notion 关键决策 | 本地文档落点 | 一致性要求 |
| --- | --- | --- |
| 2026 赛制为 12 个四队小组 A-L | `docs/requirements.md`、`docs/data-model.md`、`docs/testing.md` | 任何 schema、测试、页面筛选都不得使用 A-P 或 16 组三队假设 |
| 每组前 2 名 + 8 个最佳第三名晋级 32 强 | `docs/requirements.md`、`docs/data-model.md`、`docs/modeling.md` | 小组排名、模拟、页面展示和测试都必须支持最佳第三名 |
| MVP 优先，复杂模型延后 | `docs/requirements.md`、`docs/modeling.md`、`docs/engineering.md` | XGBoost、MLflow、深度 PRUS/ECI 不进入默认 P0 |
| 五层数据架构 raw → core → fact → feature → product | `docs/data-model.md`、`docs/requirements.md` | 新表必须归属到明确层级 |
| 数据快照与 cutoff_time 防数据穿越 | `docs/data-model.md`、`docs/modeling.md`、`docs/testing.md` | 预测和特征必须记录数据截止时间 |
| 赔率是校准工具，不是投注入口 | `docs/modeling.md`、`docs/requirements.md`、`docs/engineering.md` | UI 不得引导下注，赔率展示必须有信息边界 |
| 预测冻结机制必须上线 | `docs/requirements.md`、`docs/data-model.md`、`docs/testing.md` | 开球后不能覆盖预测或修改竞猜 |
| 后台管理、数据质量、告警是 MVP 运营能力 | `docs/requirements.md`、`docs/api.md`、`docs/testing.md` | P0 不只包含用户侧页面，还包含运营侧闭环 |
| 合规边界为非现金积分竞猜 | `README.md`、`AGENTS.md`、`docs/requirements.md`、`docs/release.md` | 不得新增现金、返奖、下注、派奖流程 |

## 3. 优先级映射

| 优先级 | Notion 解释 | 本地执行口径 |
| --- | --- | --- |
| P0 | MVP 必上线，形成可运营闭环 | 用户认证、赛程、预测、竞猜、锁定、计分、排行榜、后台修正、数据质量、基础告警 |
| P1 | 赛前或赛中增强 | 比分分布、球队对比、球队报告、SSE、小组出线率和冠军率模拟 |
| P2 | 赛中或赛后实验 | PRUS/ECI 可视化、XGBoost/LightGBM、MLflow、Airflow/Prefect、完整回测 |
| 暂不纳入 | 风险高或收益不足 | 社交舆情、裁判深度数据、无授权复杂爬虫、博彩化功能 |

## 4. 一致性检查清单

每次修改需求、schema、模型或产品文档时检查：

- 是否仍然只使用 A-L 小组名。
- 是否仍然支持 104 场比赛和 32 强晋级。
- 是否把 P0 用户闭环和运营闭环都保留下来。
- 是否新增了任何可能被理解为投注、下注、返奖或派奖的流程。
- 是否保留 `source_records`、`entity_mappings`、`feature_snapshots`、`predictions` 等追溯能力。
- 是否保留模型概率和赔率校准概率的区别。
- 是否保留开球冻结与赛后不可覆盖历史预测的要求。
- 是否同步更新了 `docs/api.md`、`docs/data-model.md` 或 `docs/modeling.md`。

## 5. 当前审计结论

截至 2026-05-28，本地文档已覆盖 Notion v2 的核心需求、约束、路线图和工程策略。后续最大风险不是需求缺失，而是实现阶段绕过以下三条主线：

- 数据可追溯。
- 预测与竞猜冻结。
- 非现金积分竞猜合规边界。
