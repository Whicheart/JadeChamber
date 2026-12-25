/** 个人游戏数据（角色、面板与圣遗物背包）类型，依据后端 OpenAPI 与前端对接说明定义。 */

/** 圣遗物部位类型。 */
export type EquipType =
  'EQUIP_BRACER' | 'EQUIP_NECKLACE' | 'EQUIP_SHOES' | 'EQUIP_RING' | 'EQUIP_DRESS'

/** 装备属性（武器属性、圣遗物主词条与副词条）。 */
export interface PanelStat {
  propType: string
  name: string
  value: number
}

/** 面板属性。 */
export interface PanelAttribute {
  propId: number
  name: string
  value: number
}

/** 展示柜角色简要信息。 */
export interface CharacterBrief {
  avatarId: number
  name: string | null
  iconName: string | null
  level: number | null
}

/** 战斗天赋。 */
export interface CombatTalent {
  skillId: number
  name: string | null
  iconName: string | null
  level: number
}

/** 固有天赋。 */
export interface PassiveTalent {
  proudSkillId: number
  name: string | null
  desc: string | null
  iconName: string | null
}

/** 角色面板中已解锁的命座。 */
export interface PanelConstellation {
  talentId: number
  name: string | null
  desc: string | null
  descExtra: string | null
  iconName: string | null
}

/** 角色面板中的武器。 */
export interface PanelWeapon {
  itemId: number
  name: string | null
  iconName: string | null
  rankLevel: number
  level: number
  promoteLevel: number | null
  refinement: number | null
  stats: PanelStat[]
}

/** 角色面板中已装备的圣遗物。 */
export interface PanelArtifact {
  setId: number
  setName: string | null
  equipType: EquipType
  pieceName: string | null
  iconName: string | null
  rankLevel: number
  level: number
  mainStat: PanelStat
  substats: PanelStat[]
}

/** 角色面板。 */
export interface CharacterPanelResponse {
  avatarId: number
  name: string | null
  iconName: string | null
  level: number | null
  constellationCount: number
  friendshipLevel: number | null
  combatTalents: CombatTalent[]
  passiveTalents: PassiveTalent[]
  constellations: PanelConstellation[]
  weapon: PanelWeapon | null
  artifacts: PanelArtifact[]
  attributes: PanelAttribute[]
}

/** 展示柜角色列表响应。 */
export interface CharacterListResponse {
  characters: CharacterBrief[]
}

/** 圣遗物背包条目。 */
export interface BackpackArtifactItem {
  id: string
  setId: number
  setName: string | null
  equipType: EquipType
  pieceName: string | null
  iconName: string | null
  rankLevel: number
  level: number
  mainStat: PanelStat
  substats: PanelStat[]
}

/** 套装件数。 */
export interface ArtifactSetCount {
  setId: number
  setName: string | null
  count: number
}

/** 圣遗物背包查询参数。 */
export interface ArtifactBackpackQuery {
  setIds?: number[]
  ranks?: number[]
  equipTypes?: EquipType[]
}

/** 圣遗物背包响应。 */
export interface BackpackArtifactListResponse {
  artifacts: BackpackArtifactItem[]
  setCounts: ArtifactSetCount[]
}
