# 预测模型设计

本文档细化 2026 世界杯竞猜平台的预测模型链路、特征边界、实验特征和评估规范。

## 1. MVP 模型链路

MVP 采用三层链路：

```text
ELO 基线
  ↓
Dixon-Coles 泊松比分模型
  ↓
赔率贝叶斯校准
  ↓
最终三元概率 + 比分分布 + 解释因子
```

输出字段落库到 `predictions`，特征输入落库到 `feature_snapshots`。

## 2. Layer 1：ELO 基线

目标：

- 快速冷启动。
- 输出稳定三元概率。
- 作为模型回退基线。

输入：

- FIFA 排名差值。
- ELO 分差。
- 历史交锋矩阵。
- 比赛类型权重。

输出：

- `P_home_raw`
- `P_draw_raw`
- `P_away_raw`

约束：

- 三项之和必须为 1。
- ELO 更新必须只使用 `cutoff_time` 之前的数据。

## 3. Layer 2：Dixon-Coles 泊松比分模型

目标：

- 生成比分概率矩阵。
- 修正低比分赛果的相关性。

输入：

- 进攻强度。
- 防守强度。
- 近期进失球率。
- xG 或代理 xG。
- 控球率修正。
- 海拔和休息日修正。

低比分修正：

```python
def dixon_coles_tau(x, y, lambda_h, mu_a, rho):
    if x == 0 and y == 0:
        return 1 - lambda_h * mu_a * rho
    if x == 0 and y == 1:
        return 1 + lambda_h * rho
    if x == 1 and y == 0:
        return 1 + mu_a * rho
    if x == 1 and y == 1:
        return 1 - rho
    return 1.0
```

输出：

- `score_distribution`。
- `most_likely_score`。
- 三元概率汇总。

## 4. Layer 3：赔率贝叶斯校准

目标：

- 去除 bookmaker margin 后融合市场隐含概率。
- 响应伤病、临场阵容等模型可能滞后的信息。

约束：

- 赔率是校准工具，不是下注入口。
- 必须保留无赔率版本概率，用于解释和模型评估。
- 校准后仍需归一化。

建议混合：

```text
P_final = normalize(w_model * P_model + w_market * P_market)
```

初始权重：

- `w_model = 0.65`
- `w_market = 0.35`

权重可随赔率质量和回测结果调整。

## 5. 六大影响因子

| 因子 | 参考权重 | 核心指标 | MVP 用法 |
| --- | --- | --- | --- |
| 历史实力 | 25% | FIFA 排名、ELO、历届 8 强率、夺冠次数 | 主模型 |
| 近期状态 | 22% | 近 12 场胜率、进失球趋势、阵容稳定性 | 主模型 |
| 球员质量 | 20% | 阵容平均市值、核心球员状态、伤病缺阵数 | 主模型或解释 |
| 战术/xG | 18% | xG、控球率、PPDA、定位球威胁 | 主模型或代理 |
| 球员角色价值 | 10% | PRUS | 解释/实验 |
| 赛事环境 | 5% | 气候、海拔、休息日 | 主模型或修正 |

固定权重只用于 MVP 基线和解释。XGBoost/LightGBM 赛后引入后，不再依赖固定权重。

## 6. PRUS：球员角色有效性评分

PRUS 是 Player Role Utility Score，不是合同薪资评分。MVP 阶段只作为解释型辅助指标。

公式：

```text
PRUS =
  0.40 * club_role_score
+ 0.30 * games_played_ratio
+ 0.20 * form_score
+ 0.10 * intl_caps_ratio
```

规则：

- `club_role_score`：主力 1.0，轮换 0.6，替补 0.3。
- `games_played_ratio`：出场分钟 / 理论可用分钟，范围 0-1。
- `intl_caps_ratio`：`min(intl_caps / 50.0, 1.0)`。
- 缺失角色数据使用 rotation。
- 低置信度数据不得进入主模型。

## 7. CUS：如保留名称的扩展口径

只有当薪资或市值数据可靠时，才允许使用 CUS 名称。

```text
salary_relative = clip(annual_salary_eur / club_avg_salary_eur, 0, 2) * games_played_ratio

CUS =
  0.35 * club_role_score
+ 0.25 * games_played_ratio
+ 0.15 * form_score
+ 0.10 * intl_caps_ratio
+ 0.15 * salary_relative
```

约束：

- `salary_relative` 仅在 `data_confidence > 0.7` 时启用。
- 未验证前不参与主模型。

## 8. ECI：球权冲突指数

ECI 量化同位置/同角色大牌重叠等软性风险。MVP 阶段只用于解释，不参与主模型。

修正公式：

```text
norm_overlap = min(position_star_overlap / 3.0, 1.0)
norm_gini = salary_gini_coeff
norm_captain = min(captain_count / 3.0, 1.0)
norm_club = min(same_club_pairs / 5.0, 1.0)

ECI_raw =
  0.35 * norm_overlap
+ 0.25 * norm_gini
+ 0.20 * norm_captain
- 0.20 * norm_club

ECI = clamp(ECI_raw, 0.0, 1.0)
penalty_factor = 1 - ECI * 0.08
```

解释：

- 同俱乐部搭档是正向信号，用于降低冲突风险。
- ECI 最多下调 8% 胜率。
- 历史案例容易事后归因，必须通过回测验证后才能进入主模型。

## 9. 训练数据与权重

数据划分：

| 数据集 | 范围 | 用途 |
| --- | --- | --- |
| 训练集 | 2006-2018 世界杯及相关比赛 | 模型训练 |
| 验证集 | 2022 卡塔尔世界杯 | 离线评估，不参与训练 |
| 线上监控 | 2026 世界杯实时 | 漂移检测，对比赔率基线 |

比赛类型权重：

| 比赛类型 | 权重 |
| --- | --- |
| 世界杯 / 洲际杯正赛 | 1.0 |
| 欧冠决赛圈 / 联合会杯 | 0.9 |
| 世界杯预选赛最终阶段 | 0.7 |
| 世界杯预选赛早期阶段 | 0.5 |
| 热身赛 | 0.3 |

## 10. 评价指标

优先级：

1. Multiclass Log-Loss。
2. Brier Score / RPS。
3. 校准曲线。
4. 与 ELO 基线和市场赔率基线对比。

不使用 ROC-AUC 作为核心指标。

## 11. 上线门槛

任何新模型上线前必须满足：

- 概率归一化。
- 有 `model_version`。
- 有 `feature_set_version`。
- 有 `cutoff_time`。
- 有可解释输出。
- 有与 ELO 和市场赔率的对比。
- 不覆盖已冻结预测。

如果新模型未稳定优于 ELO 或赔率基线，应退回基线。

## 12. 赛后迭代

赛后可引入：

- XGBoost。
- LightGBM。
- MLflow。
- Leave-One-Tournament-Out 验证。
- PRUS/ECI 消融实验。
- 完整模型校准报告。
