/**
 * 个人游戏数据（角色面板与圣遗物背包）类型，依据后端 OpenAPI JSON 定义。
 * OpenAPI 未声明 required 字段，因此所有字段均按可选处理。
 */

/** 展示柜角色简要信息。 */
export interface CharacterBrief {
  avatarId?: number
  name?: string
  icon?: string
  level?: number
}

/** 面板属性。 */
export interface CharacterStat {
  key?: string
  label?: string
  value?: number
  baseValue?: number
  bonusValue?: number
  percent?: boolean
}

/** 战斗天赋。 */
export interface CharacterTalent {
  name?: string
  level?: number
}

/** 角色面板中的武器。 */
export interface PanelWeapon {
  itemId?: number
  name?: string
  icon?: string
  rarity?: number
  level?: number
  refinement?: number
  mainStat?: CharacterStat
  subStat?: CharacterStat
  passive?: string
}

/** 圣遗物卡片。 */
export interface ArtifactCardItem {
  characterId?: number
  characterName?: string
  slot?: string
  setId?: number
  setName?: string
  icon?: string
  rarity?: number
  level?: number
  mainStat?: CharacterStat
  substats?: CharacterStat[]
}

/** 展示柜角色列表。 */
export interface CharacterListResponse {
  avatars?: CharacterBrief[]
}

/** 角色面板。 */
export interface CharacterPanelResponse {
  avatarId?: number
  name?: string
  icon?: string
  level?: number
  constellation?: number
  uid?: string
  talents?: CharacterTalent[]
  stats?: CharacterStat[]
  weapon?: PanelWeapon
  artifacts?: ArtifactCardItem[]
}

/** 套装件数。 */
export interface ArtifactSetCount {
  setName?: string
  count?: number
}

/** 圣遗物背包。 */
export interface ArtifactBackpackResponse {
  sets?: ArtifactSetCount[]
  artifacts?: ArtifactCardItem[]
}
