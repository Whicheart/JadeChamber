import { ApiError, fetchData, mutate } from './index'
import type {
  AccountBinding,
  AccountInfo,
  AccountSession,
  CsrfTokenResponse,
  PlayerOverview,
  SyncCodeResponse,
} from '../types'

const SESSION_PATH = '/session'
const ME_PATH = '/me'
const BINDINGS_PATH = '/me/bindings'

/** 绑定 UID：首次绑定自动创建账号。依据 POST /session/bind。 */
export function bindUid(uid: string): Promise<AccountSession> {
  return mutate<AccountSession>('post', `${SESSION_PATH}/bind`, { uid }, '绑定 UID 失败')
}

/** 用同步码恢复账号。依据 POST /session/sync。 */
export function syncAccount(syncCode: string): Promise<AccountSession> {
  return mutate<AccountSession>('post', `${SESSION_PATH}/sync`, { syncCode }, '同步账号失败')
}

/** 获取当前账号。依据 GET /me。 */
export function getAccount(): Promise<AccountInfo> {
  return fetchData<AccountInfo>(ME_PATH, '获取账号信息失败')
}

/** 获取写操作使用的 CSRF 令牌。依据 GET /me/csrf-token。 */
export async function getCsrfToken(): Promise<string> {
  const url = `${ME_PATH}/csrf-token`
  const result = await fetchData<CsrfTokenResponse>(url, '获取安全令牌失败')

  if (!result.csrfToken) {
    throw new ApiError('安全令牌缺失', { status: 500, method: 'GET', url })
  }

  return result.csrfToken
}

/** 获取当前同步码。依据 GET /me/sync-code。 */
export async function getSyncCode(): Promise<string> {
  const url = `${ME_PATH}/sync-code`
  const result = await fetchData<SyncCodeResponse>(url, '获取同步码失败')

  if (!result.syncCode) {
    throw new ApiError('同步码缺失', { status: 500, method: 'GET', url })
  }

  return result.syncCode
}

/** 重新生成同步码，旧码立即失效。依据 POST /me/sync-code。 */
export async function regenerateSyncCode(): Promise<string> {
  const url = `${ME_PATH}/sync-code`
  const result = await mutate<SyncCodeResponse>('post', url, undefined, '重新生成同步码失败')

  if (!result.syncCode) {
    throw new ApiError('同步码缺失', { status: 500, method: 'POST', url })
  }

  return result.syncCode
}

/** 添加 UID 到当前账号。依据 POST /me/bindings。 */
export function addBinding(uid: string): Promise<AccountBinding> {
  return mutate<AccountBinding>('post', BINDINGS_PATH, { uid }, '添加 UID 失败')
}

/** 刷新绑定数据。依据 POST /me/bindings/{bindingId}/refresh。 */
export function refreshBinding(bindingId: string): Promise<PlayerOverview> {
  return mutate<PlayerOverview>(
    'post',
    `${BINDINGS_PATH}/${bindingId}/refresh`,
    undefined,
    '刷新数据失败',
  )
}

/** 设为主 UID。依据 PATCH /me/bindings/{bindingId}/primary。 */
export function setPrimaryBinding(bindingId: string): Promise<void> {
  return mutate<void>(
    'patch',
    `${BINDINGS_PATH}/${bindingId}/primary`,
    undefined,
    '切换主 UID 失败',
  )
}

/** 解绑 UID。依据 DELETE /me/bindings/{bindingId}。 */
export function unbind(bindingId: string): Promise<void> {
  return mutate<void>('delete', `${BINDINGS_PATH}/${bindingId}`, undefined, '解绑 UID 失败')
}

/** 获取绑定总览。依据 GET /me/bindings/{bindingId}/overview。 */
export function getOverview(bindingId: string): Promise<PlayerOverview> {
  return fetchData<PlayerOverview>(`${BINDINGS_PATH}/${bindingId}/overview`, '获取账号总览失败')
}

/** 删除账号及其全部绑定、快照、同步码与设备会话。依据 DELETE /me。 */
export function deleteAccount(): Promise<void> {
  return mutate<void>('delete', ME_PATH, undefined, '删除账号失败')
}
