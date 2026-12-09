## 未使用

| 接口/对象                                                  | 备注 |
| ---------------------------------------------------------- | ---- |
| `GET /api/avatar/{id}/outfits`（`AvatarOutfitResponse`）   | 4    |

## 部分使用

| 接口/对象                                                              | 未用字段                                                                                               | 备注                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `GET /api/avatar/list`（`AvatarBrief`）                                | `sortId`, `qualityType`, `element`, `weaponType`                                                       | 可能会在列表页用于展示；`qualityType`要用在品质底图（**优先**）      |
| `GET /api/avatar/{id}/base-info`（`AvatarBaseInfoResponse`）           | `id`, `country`, `qualityType`, `tags`, `arkheType`                                                    | `tags`与`arkheType`或许没什么用，先留着看看；`country`好像肯定没用？ |
| `GET /api/avatar/{id}/skills`（`AvatarSkillResponse`）                 | `id`, `combatSkills[].combatSkillDataList[].level`, `specialProudSkills[].combatSkillDataList[].level` | 可以考虑使用level字段代替下标索引？                                  |
| `GET /api/avatar/{id}/constellations`（`AvatarConstellationResponse`） | `id`                                                                                                   |                                                                      |
| `GET /api/avatar/{id}/stories`（`AvatarStoryResponse`）                | `id`                                                                                                   |                                                                      |
| `GET /api/avatar/{id}/voices`（`AvatarVoiceResponse`）                 | `id`, `dailies[].tips`, `battles[].tips`                                                               | **优先**                                                             |
| `GET /api/weapon/list`（`WeaponBrief`）                                | `sortId`, `rank`, `weaponType`                                                                         | 同角色列；`rank`要用在品质底图（**优先**）                           |
| `GET /api/weapon/{id}/base-info`（`WeaponBaseInfoResponse`）           | `id`                                                                                                   |                                                                      |
| `GET /api/reliquary/list`（`RelicSetBrief`）                           | `setId`, `maxRankLevel`                                                                                | `maxRankLevel`要用在品质底图（**优先**）                             |
| `GET /api/reliquary/{id}/base-info`（`ReliquaryBaseInfoResponse`）     | `setId`                                                                                                |                                                                      |
| `GET /api/monster/{id}/base-info`（`MonsterBaseInfoResponse`）         | `id`                                                                                                   | 3                                                                    |
| `GET /api/monster/list`（`MonsterBrief`）                              | `type`                                                                                                 |                                                                      |

## 已使用

| 接口/对象                                                     | 备注 |
| ------------------------------------------------------------- | ---- |
| `GET /api/reliquary/prop-rank`（`ReliquaryPropRankResponse`） |      |
