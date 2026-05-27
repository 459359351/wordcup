# API 设计初稿

本文档定义 2026 世界杯竞猜平台的 API 边界。当前代码只实现 `/health`，其余接口为 P0/P1 设计约定，供后续 issue 拆分和验收使用。

## 1. 通用约定

- API 默认返回 JSON。
- 认证使用 JWT Bearer Token。
- 时间字段使用 ISO 8601，后端存储使用带时区时间。
- 分页接口默认支持 `limit`、`offset` 或 cursor，具体实现时保持一致。
- 错误响应应保持统一格式。

错误响应建议：

```json
{
  "code": "PICK_LOCKED",
  "message": "比赛已开球，竞猜已锁定",
  "details": {}
}
```

## 2. 健康检查

### GET `/health`

用途：服务健康检查。

响应：

```json
{
  "status": "ok",
  "app_name": "World Cup Pick'em",
  "environment": "local"
}
```

验收：

- 不需要认证。
- 服务启动后返回 200。

## 3. 认证 API（P0）

### POST `/auth/register`

用途：用户注册。

请求字段：

- `email`
- `username`
- `password`
- `display_name`

验收：

- 邮箱和用户名唯一。
- 密码不明文存储。
- 禁用或重复用户返回明确错误。

### POST `/auth/login`

用途：用户登录并获取 JWT。

验收：

- 密码错误返回 401。
- 禁用用户不可登录。
- token 不写入日志。

### GET `/me`

用途：获取当前用户信息。

验收：

- 需要认证。
- 不返回密码哈希。

## 4. 赛程 API（P0）

### GET `/matches`

用途：赛程列表。

查询参数：

- `group_name`：A-L。
- `stage`：group、r32、r16、qf、sf、third_place、final。
- `date_from`
- `date_to`
- `status`

响应字段：

- `match_id`
- `home_team`
- `away_team`
- `group_name`
- `stage`
- `kickoff_datetime`
- `venue`
- `status`
- `score`
- `is_prediction_frozen`

验收：

- 可表示全部 104 场比赛。
- 小组赛只允许 A-L。
- 淘汰赛 `group_name` 为空。

### GET `/matches/{match_id}`

用途：比赛详情。

响应应包含：

- 比赛基础信息。
- 当前比分和状态。
- 预测摘要。
- 用户竞猜状态（登录时）。

## 5. 预测 API（P0/P1）

### GET `/matches/{match_id}/prediction`

用途：获取比赛预测。

响应字段：

- `prediction_id`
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
- `is_frozen`

验收：

- 三元概率归一化。
- 冻结后不可覆盖。
- 缺失数据时返回明确状态，而不是伪造概率。

### POST `/admin/matches/{match_id}/prediction/recalculate`

用途：管理员触发预测重算。

验收：

- 需要管理员权限。
- 已冻结预测不得覆盖，只能新增新版本或复盘记录。

## 6. 用户竞猜 API（P0）

### GET `/me/picks`

用途：查看我的竞猜记录。

验收：

- 需要认证。
- 返回得分、命中状态和锁定状态。

### POST `/matches/{match_id}/pick`

用途：提交或修改竞猜。

请求字段：

- `predicted_result`：H/D/A。
- `predicted_score_home`：可选。
- `predicted_score_away`：可选。

验收：

- 需要认证。
- 同一用户同一比赛只有一条有效竞猜。
- 开球前可修改。
- 开球后返回 `PICK_LOCKED`。

## 7. 排行榜 API（P0）

### GET `/leaderboards`

用途：查看排行榜。

响应字段：

- `rank`
- `user_id`
- `display_name`
- `total_points`
- `correct_results`
- `correct_scores`
- `updated_at`

验收：

- 排名规则稳定。
- 同分排序规则明确。
- 显示最近更新时间。

## 8. 管理 API（P0）

### PATCH `/admin/matches/{match_id}`

用途：修正赛程、场馆、状态。

验收：

- 需要管理员权限。
- 产生审计日志。

### PATCH `/admin/matches/{match_id}/score`

用途：修正比分和比赛结果。

验收：

- 需要管理员权限。
- 可触发计分和排行榜重算。

### POST `/admin/matches/{match_id}/freeze`

用途：冻结预测和用户竞猜。

验收：

- 事务内同时冻结 predictions 和 picks。
- 操作幂等。
- 产生审计日志。

## 9. 数据质量 API（P0）

### GET `/admin/data-quality`

用途：查看数据质量面板。

响应应包含：

- 每场比赛特征完整度。
- 缺失字段。
- 数据源最近更新时间。
- 赔率异常。
- 概率归一化异常。

验收：

- 需要管理员或运营权限。
- 能定位到具体 match_id 和数据源。

## 10. 赛中推送 API（P1）

### GET `/events/live-scores`

用途：SSE 推送比分和比赛状态。

验收：

- 断线后前端可重连或回退轮询。
- 不依赖 WebSocket 作为 MVP 必选项。
