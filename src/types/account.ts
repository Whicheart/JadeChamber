/** 账号、设备会话、同步码与玩家总览类型，依据后端 OpenAPI 与前端对接说明定义。 */

/** 绑定 UID 请求体。 */
export interface AccountBindRequest {
  uid: string
}

/** 同步账号请求体。 */
export interface AccountSyncRequest {
  syncCode: string
}

/** 已绑定 UID。 */
export interface BoundUid {
  uid: number
  nickname: string | null
  isDefault: boolean
}

/** 平台账号摘要。 */
export interface AccountResponse {
  accountId: string
  /** 默认 UID，即最早绑定的 UID；无绑定 UID 时为 null。 */
  defaultUid: number | null
  /** 默认 UID 最近一次成功快照中的昵称；无快照或快照无昵称时为 null。 */
  defaultUidNickname: string | null
  /** 已绑定 UID 列表，按绑定先后顺序排列。 */
  boundUids: BoundUid[]
}

/** 首次绑定或新增绑定 UID 的响应。 */
export interface AccountBindResponse {
  /** 首次创建账号时为新设备会话令牌；已有账号新增绑定 UID 时为 null。 */
  sessionToken: string | null
  account: AccountResponse
  /** 自动获取数据的失败提示文案；成功时为 null。 */
  fetchMessage: string | null
}

/** 使用同步码加入账号的响应。 */
export interface AccountSyncResponse {
  sessionToken: string
  account: AccountResponse
}

/** 同步码响应。 */
export interface AccountSyncCodeResponse {
  syncCode: string
}

/** 展示柜角色简要信息。 */
export interface PlayerAvatarInfo {
  avatarId?: number
  level?: number
  costumeId?: number
}

/** 玩家头像信息，不同数据源版本可能使用 avatarId 或 id。 */
export interface PlayerProfilePicture {
  avatarId?: number
  id?: number
  costumeId?: number
}

/** 数据源返回的玩家信息原始对象，字段可能缺失或新增。 */
export interface PlayerInfo {
  nickname?: string
  level?: number
  signature?: string
  worldLevel?: number
  nameCardId?: number
  namecardId?: number
  finishAchievementNum?: number
  towerFloorIndex?: number
  towerLevelIndex?: number
  towerStarIndex?: number
  theaterActIndex?: number
  theaterStarIndex?: number
  theaterModeIndex?: number
  stygianIndex?: number
  stygianSeconds?: number
  stygianId?: number
  stygianScore?: number
  fetterCount?: number
  maxFriendshipCount?: number
  isShowAvatarTalent?: boolean
  showAvatarInfoList?: PlayerAvatarInfo[]
  showNameCardIdList?: number[]
  profilePicture?: PlayerProfilePicture
}

/** 指定 UID 的总览。 */
export interface AccountOverviewResponse {
  account: AccountResponse
  region: string | null
  playerInfo: PlayerInfo | null
  profileUnavailable: boolean | null
}

/** 本次设备本地保存的账号记录。sessionToken 为 null 表示会话已失效。 */
export interface AccountRecord {
  accountId: string
  sessionToken: string | null
  account: AccountResponse
  /** 当前查看 UID，由前端在本机维护。 */
  currentUid: number | null
}

/** 本地账号存储结构。 */
export interface AccountStorageData {
  version: 1
  activeAccountId: string | null
  accounts: AccountRecord[]
}
