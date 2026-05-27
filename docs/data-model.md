# 数据模型设计

本文档细化 Notion 数据模型子页中的五层数据架构、核心表、字段约束和数据来源优先级。实现 schema 时以迁移文件为准，但不得偏离本文档的业务约束。

## 1. 五层数据架构

| 层级 | 名称 | 职责 | 代表表 |
| --- | --- | --- | --- |
| L1 | raw / staging | 每次抓取的原始快照，保留来源、时间、哈希 | `source_records` |
| L2 | core | 稳定实体，低频变化 | `teams`、`players`、`venues`、`referees` |
| L3 | fact | 时序事实记录，每条带时间戳 | `matches`、`match_team_stats`、`group_standings`、`squad_selections`、`odds_snapshots` |
| L4 | feature / prediction | 按比赛和时间点生成的特征、预测和模拟快照 | `team_rating_snapshots`、`player_season_stats`、`feature_snapshots`、`predictions`、`tournament_simulations` |
| L5 | product | 用户侧数据，与预测引擎解耦 | `users`、`picks`、`scoring_rules`、`leaderboards` |

## 2. Core 层

### `teams`

稳定国家队档案。不得存放时间变化字段。

字段：

- `team_id`
- `name`
- `nation_code`
- `confederation`
- `world_cup_wins`
- `best_wc_stage`
- `wc_appearances`
- `neutral_win_rate`

移出字段：

- `fifa_ranking`
- `elo_rating`
- `recent_form_score`
- `coach_win_rate`

这些字段进入 `team_rating_snapshots`。

### `players`

球员基础身份信息。赛季数据进入 `player_season_stats`。

字段：

- `player_id`
- `team_id`
- `name`
- `birthdate`
- `position`
- `height_cm`
- `club_name`
- `club_league`
- `market_value_eur`
- `intl_caps`
- `intl_goals`
- `annual_salary_eur`
- `contract_end_year`

要求：

- 年薪、合同、市值均需配套 `data_confidence` 或来源记录。
- 缺失或估算数据不得直接进入主模型。

### `venues`

字段：

- `venue_id`
- `name`
- `city`
- `country`
- `altitude_m`
- `capacity`
- `climate_type`
- `avg_temp_june_c`
- `surface_type`

墨西哥城等高海拔场馆需支持单独建模。

## 3. Fact 层

### `matches`

字段：

- `match_id`
- `home_team_id`
- `away_team_id`
- `venue_id`
- `referee_id`
- `stage`
- `group_name`
- `kickoff_datetime`
- `home_score`
- `away_score`
- `result`
- `is_extra_time`
- `is_penalty_shootout`
- `penalty_winner_team_id`
- `extra_home_score`
- `extra_away_score`
- `rest_days_home`
- `rest_days_away`
- `is_prediction_frozen`

约束：

- 小组赛 `group_name` 只能为 A-L。
- 淘汰赛 `group_name` 应为空。
- 常规时间结果使用 H/D/A。
- 淘汰赛必须能表达加时和点球。

### `match_team_stats`

单队单场统计，替代把主客队混在一行的设计。

字段：

- `stat_id`
- `match_id`
- `team_id`
- `is_home`
- `xG`
- `xGA`
- `possession_pct`
- `shots`
- `shots_on_target`
- `ppda_score`
- `formation`
- `set_piece_threats`

### `group_standings`

字段：

- `standing_id`
- `group_name`
- `team_id`
- `played`
- `won`
- `drawn`
- `lost`
- `goals_for`
- `goals_against`
- `goal_diff`
- `points`
- `group_rank`
- `advances`
- `is_best_third`
- `updated_at`

约束：

- `UNIQUE(group_name, team_id)`。
- 最佳第三名排序需支持积分、净胜球、进球数、公平竞赛积分、抽签。

### `squad_selections`

字段：

- `selection_id`
- `team_id`
- `player_id`
- `squad_number`
- `is_available`
- `injury_note`
- `expected_role`
- `data_confidence`
- `updated_at`

### `odds_snapshots`

字段：

- `odds_id`
- `match_id`
- `bookmaker`
- `market_type`
- `home_win_odds`
- `draw_odds`
- `away_win_odds`
- `implied_prob_home`
- `implied_prob_draw`
- `implied_prob_away`
- `is_closing`
- `recorded_at`

要求：

- 必须保存原始赔率和去水后概率。
- 赔率只用于校准和展示，不用于投注流程。

## 4. Feature / Prediction 层

### `team_rating_snapshots`

字段：

- `snapshot_id`
- `team_id`
- `as_of_date`
- `fifa_ranking`
- `elo_rating`
- `recent_form_score`
- `avg_squad_value_eur`
- `coach_name`
- `coach_win_rate`

约束：

- `UNIQUE(team_id, as_of_date)`。

### `player_season_stats`

字段：

- `stat_id`
- `player_id`
- `season`
- `competition`
- `club_name`
- `appearances`
- `goals`
- `assists`
- `minutes_played`
- `games_played_ratio`
- `club_role`
- `is_club_captain`
- `xg_per_90`
- `data_confidence`

### `feature_snapshots`

字段：

- `snapshot_id`
- `match_id`
- `model_version`
- `feature_set_version`
- `cutoff_time`
- `features_json`
- `created_at`

要求：

- `cutoff_time` 是防数据穿越的硬约束。
- 同一预测版本必须能回放当时使用的特征。

### `predictions`

字段：

- `prediction_id`
- `match_id`
- `model_version`
- `feature_set_version`
- `cutoff_time`
- `p_home`
- `p_draw`
- `p_away`
- `p_home_no_odds`
- `p_draw_no_odds`
- `p_away_no_odds`
- `most_likely_score`
- `score_distribution`
- `explanation_json`
- `created_at`
- `is_frozen`

约束：

- 三元概率必须归一化。
- 冻结后不得覆盖。
- 赛后复盘新增记录，不改写赛前预测。

### `tournament_simulations`

字段：

- `sim_id`
- `team_id`
- `run_date`
- `model_version`
- `n_simulations`
- `group_advance_pct`
- `r32_pct`
- `r16_pct`
- `qf_pct`
- `sf_pct`
- `final_pct`
- `win_pct`

P1/P2 实现，MVP 可延后。

## 5. Product 层

### `users`

字段：

- `user_id`
- `username`
- `email`
- `hashed_password`
- `display_name`
- `oauth_provider`
- `created_at`
- `is_active`

### `picks`

字段：

- `pick_id`
- `user_id`
- `match_id`
- `predicted_result`
- `predicted_score_home`
- `predicted_score_away`
- `submitted_at`
- `is_locked`
- `points_earned`

约束：

- 同一用户同一比赛只能有一条有效竞猜。
- 开球后 `is_locked = true`，不可修改。

### `scoring_rules`

建议字段：

- `rule_id`
- `version`
- `correct_result_points`
- `exact_score_bonus`
- `knockout_policy`
- `is_active`
- `created_at`

### `leaderboards`

字段：

- `user_id`
- `total_points`
- `correct_results`
- `correct_scores`
- `rank`
- `updated_at`

## 6. 基础设施表

### `source_records`

字段：

- `record_id`
- `source_name`
- `source_url`
- `entity_type`
- `entity_id`
- `fetched_at`
- `raw_hash`
- `license_note`
- `data_confidence`

### `entity_mappings`

字段：

- `mapping_id`
- `entity_type`
- `internal_id`
- `source_name`
- `external_id`

约束：

- `UNIQUE(entity_type, source_name, external_id)`。

## 7. 数据来源优先级

| 数据类型 | 推荐来源 | 获取方式 | MVP 优先级 |
| --- | --- | --- | --- |
| 赛程/比分 | API-Football Basic | REST API | P0 |
| FIFA 排名/历届战绩 | FIFA 官网、Wikipedia、RSSSF | 手动/爬虫 | P0 |
| 历史比赛结果 | Kaggle、football-data.co.uk | CSV | P0 |
| 场馆/天气信息 | OpenWeather、Wikipedia | API/手动 | P0 |
| 比赛赔率 | Odds-API Basic | REST API | P0 |
| 球员基础信息 | Transfermarkt、FBref | 爬虫/手动 | P0/P1 |
| 球员赛季统计/xG | FBref、StatsBomb | API/爬虫 | P1 |
| 实时伤病 | API-Football、Transfermarkt | API/爬虫 | P1 |
| 年薪/合同 | Capology、Transfermarkt | 估算/爬虫 | P2 |
| 裁判数据 | Transfermarkt | 非结构化爬虫 | P3 |
| 社交舆情 | X API | 付费 API | 暂不纳入 |
