import { ApiError, fetchAuthData, postPublicData, sendAuthData } from './http'
import type {
  AccountBindRequest,
  AccountBindResponse,
  AccountOverviewResponse,
  AccountResponse,
  AccountSyncCodeResponse,
  AccountSyncRequest,
  AccountSyncResponse,
} from '../types'

const ACCOUNT_PATH = '/account'
const UIDS_PATH = `${ACCOUNT_PATH}/uids`
const SYNC_CODE_PATH = `${ACCOUNT_PATH}/sync-code`

/** 首次绑定 UID，创建平台账号与设备会话。依据 POST /api/account。 */
export async function createAccount(uid: string): Promise<AccountBindResponse> {
  const body: AccountBindRequest = { uid }
  const result = await postPublicData<AccountBindResponse>(ACCOUNT_PATH, body, '绑定 UID 失败')

  if (!result.sessionToken || !result.account) {
    throw new ApiError('绑定结果异常，请稍后重试', {
      status: 500,
      method: 'POST',
      url: ACCOUNT_PATH,
    })
  }

  return result
}

/** 使用同步码加入账号，建立新的设备会话。依据 POST /api/account/sync。 */
export async function syncAccount(syncCode: string): Promise<AccountSyncResponse> {
  const body: AccountSyncRequest = { syncCode }
  const result = await postPublicData<AccountSyncResponse>(
    `${ACCOUNT_PATH}/sync`,
    body,
    '同步账号失败',
  )

  if (!result.sessionToken || !result.account) {
    throw new ApiError('同步结果异常，请稍后重试', {
      status: 500,
      method: 'POST',
      url: `${ACCOUNT_PATH}/sync`,
    })
  }

  return result
}

/** 查询平台账号摘要。依据 GET /api/account。 */
export function getAccount(token: string): Promise<AccountResponse> {
  return fetchAuthData<AccountResponse>(token, ACCOUNT_PATH, '获取账号信息失败')
}

/** 为当前账号新增绑定 UID。依据 POST /api/account/uids。 */
export async function addBoundUid(token: string, uid: string): Promise<AccountBindResponse> {
  const body: AccountBindRequest = { uid }
  const result = await sendAuthData<AccountBindResponse>(
    'post',
    token,
    UIDS_PATH,
    body,
    '添加 UID 失败',
  )

  if (!result?.account) {
    throw new ApiError('绑定结果异常，请稍后重试', {
      status: 500,
      method: 'POST',
      url: UIDS_PATH,
    })
  }

  return result
}

/** 解绑 UID。依据 DELETE /api/account/uids/{uid}。 */
export async function unbindUid(token: string, uid: number): Promise<void> {
  await sendAuthData<void>('delete', token, `${UIDS_PATH}/${uid}`, undefined, '解绑 UID 失败')
}

/** 查看当前同步码。依据 GET /api/account/sync-code。 */
export async function getSyncCode(token: string): Promise<string> {
  const result = await fetchAuthData<AccountSyncCodeResponse>(
    token,
    SYNC_CODE_PATH,
    '获取同步码失败',
  )

  if (!result.syncCode) {
    throw new ApiError('同步码暂不可用，请稍后重试', {
      status: 500,
      method: 'GET',
      url: SYNC_CODE_PATH,
    })
  }

  return result.syncCode
}

/** 重新生成同步码，旧码立即失效。依据 POST /api/account/sync-code。 */
export async function regenerateSyncCode(token: string): Promise<string> {
  const result = await sendAuthData<AccountSyncCodeResponse>(
    'post',
    token,
    SYNC_CODE_PATH,
    undefined,
    '重新生成同步码失败',
  )

  if (!result?.syncCode) {
    throw new ApiError('同步码暂不可用，请稍后重试', {
      status: 500,
      method: 'POST',
      url: SYNC_CODE_PATH,
    })
  }

  return result.syncCode
}

/** 手动刷新指定 UID 的数据。依据 POST /api/account/uids/{uid}/refresh。 */
export async function refreshUid(token: string, uid: number): Promise<void> {
  await sendAuthData<void>('post', token, `${UIDS_PATH}/${uid}/refresh`, undefined, '刷新数据失败')
}

/** 查询指定 UID 的总览。依据 GET /api/account/uids/{uid}/overview。 */
export function getOverview(token: string, uid: number): Promise<AccountOverviewResponse> {
  return fetchAuthData<AccountOverviewResponse>(
    token,
    `${UIDS_PATH}/${uid}/overview`,
    '获取账号总览失败',
  )
}

/** 删除当前平台账号及全部数据。依据 DELETE /api/account。 */
export async function deleteAccount(token: string): Promise<void> {
  await sendAuthData<void>('delete', token, ACCOUNT_PATH, undefined, '删除账号失败')
}
