/**
 * 账号、绑定、会话与玩家总览类型，依据后端 OpenAPI JSON 定义。
 * OpenAPI 未声明 required 字段，因此所有字段均按可选处理。
 */

/** 绑定与总览的数据状态。 */
export type AccountStatus = 'OK' | 'SHOWCASE_CLOSED' | 'PARTIAL' | null

/** 账号下的一条 UID 绑定。 */
export interface AccountBinding {
  id?: string
  uid?: string
  server?: string
  primary?: boolean
  nickname?: string
  level?: number
  characterCount?: number
  status?: AccountStatus
  lastFetchedAt?: string
  nextRefreshAt?: string
}

/** 绑定或同步成功后的会话信息。 */
export interface AccountSession {
  bindings?: AccountBinding[]
  primaryBindingId?: string
  hasSyncCode?: boolean
  csrfToken?: string
}

/** 当前账号信息。 */
export interface AccountInfo {
  bindings?: AccountBinding[]
  primaryBindingId?: string
  hasSyncCode?: boolean
}

/** 当前同步码。 */
export interface SyncCodeResponse {
  syncCode?: string
}

/** 写操作使用的安全令牌。 */
export interface CsrfTokenResponse {
  csrfToken?: string
}

/** 玩家总览。 */
export interface PlayerOverview {
  bindingId?: string
  uid?: string
  server?: string
  nickname?: string
  level?: number
  worldLevel?: number
  signature?: string
  showcaseOpen?: boolean
  characterCount?: number
  lastFetchedAt?: string
  nextRefreshAt?: string
  status?: AccountStatus
}

/** 绑定 UID 请求体。 */
export interface BindUidRequest {
  uid: string
}

/** 同步账号请求体。 */
export interface SyncAccountRequest {
  syncCode: string
}
