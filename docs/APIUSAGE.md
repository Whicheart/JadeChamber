## 未使用

| 接口/对象                                                | 备注 |
| -------------------------------------------------------- | ---- |
| `GET /api/avatar/{id}/outfits`（`AvatarOutfitResponse`） | 4    |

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
| `GET /api/monster/{id}/base-info`（`MonsterBaseInfoResponse`）         | `id`                                                                                                   |                                                                      |
| `GET /api/monster/list`（`MonsterBrief`）                              | `type`                                                                                                 |                                                                      |
| `GET /api/me/bindings/{bindingId}/characters/{avatarId}`（`CharacterPanelResponse`） | `avatarId`, `artifacts[].characterId`, `artifacts[].characterName`                                     |                                                                      |
| `GET /api/me/bindings/{bindingId}/artifacts`（`ArtifactBackpackResponse`） | `artifacts[].characterId`                                                                              |                                                                      |

## 已使用

| 接口/对象                                                                       | 备注 |
| ------------------------------------------------------------------------------- | ---- |
| `GET /api/reliquary/prop-rank`（`ReliquaryPropRankResponse`）                   |      |
| `POST /api/session/bind`（`SessionResponse`）                                   |      |
| `POST /api/session/sync`（`SessionResponse`）                                   |      |
| `GET /api/me`（`AccountResponse`）                                              |      |
| `GET /api/me/csrf-token`（`CsrfTokenResponse`）                                 |      |
| `GET /api/me/sync-code`（`SyncCodeResponse`）                                   |      |
| `POST /api/me/sync-code`（`SyncCodeResponse`）                                  |      |
| `POST /api/me/bindings`（`BindingResponse`）                                    |      |
| `POST /api/me/bindings/{bindingId}/refresh`（`PlayerOverviewResponse`）         |      |
| `PATCH /api/me/bindings/{bindingId}/primary`（`ResultVoid`）                    |      |
| `DELETE /api/me/bindings/{bindingId}`（`ResultVoid`）                           |      |
| `GET /api/me/bindings/{bindingId}/overview`（`PlayerOverviewResponse`）         |      |
| `GET /api/me/bindings/{bindingId}/characters`（`CharacterListResponse`）        |      |
| `DELETE /api/me`（`ResultVoid`）                                                |      |
