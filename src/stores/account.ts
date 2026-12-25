import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { ApiError, setUnauthorizedHandler } from '../api/http'
import {
  addBoundUid as addBoundUidRequest,
  createAccount as createAccountRequest,
  deleteAccount as deleteAccountRequest,
  getAccount as getAccountRequest,
  getSyncCode as getSyncCodeRequest,
  regenerateSyncCode as regenerateSyncCodeRequest,
  refreshUid as refreshUidRequest,
  syncAccount as syncAccountRequest,
  unbindUid as unbindUidRequest,
} from '../api/account'
import type { AccountRecord, AccountResponse } from '../types'
import { loadAccountStorage, saveAccountStorage } from '../utils/accountStorage'

export type AccountState = 'unknown' | 'guest' | 'expired' | 'ready'

/** 404：本地选中的 UID 已不在当前账号绑定列表中。 */
export function isUnboundUidError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404 && error.message === '账号未绑定该 UID'
}

function resolveCurrentUid(account: AccountResponse, candidate: number | null): number | null {
  if (candidate !== null && account.boundUids.some((item) => item.uid === candidate)) {
    return candidate
  }

  if (
    account.defaultUid !== null &&
    account.boundUids.some((item) => item.uid === account.defaultUid)
  ) {
    return account.defaultUid
  }

  return account.boundUids[0]?.uid ?? null
}

/** 账号状态：本地多账号记录、设备会话、当前查看 UID 与刷新。 */
export const useAccountStore = defineStore('account', () => {
  const accounts = ref<AccountRecord[]>([])
  const activeAccountId = ref<string | null>(null)
  const initialized = ref(false)
  const refreshing = ref(false)
  const dataVersion = ref(0)

  const activeRecord = computed(
    () => accounts.value.find((record) => record.accountId === activeAccountId.value) ?? null,
  )
  const account = computed(() => activeRecord.value?.account ?? null)
  const boundUids = computed(() => account.value?.boundUids ?? [])
  const currentUid = computed(() => activeRecord.value?.currentUid ?? null)
  const token = computed(() => activeRecord.value?.sessionToken ?? null)
  const currentBinding = computed(
    () => boundUids.value.find((item) => item.uid === currentUid.value) ?? null,
  )
  const state = computed<AccountState>(() => {
    if (!initialized.value) return 'unknown'
    if (!activeRecord.value) return 'guest'

    return activeRecord.value.sessionToken ? 'ready' : 'expired'
  })
  const dataKey = computed(
    () => `${activeAccountId.value ?? ''}:${currentUid.value ?? ''}:${dataVersion.value}`,
  )

  setUnauthorizedHandler((expiredToken) => {
    const index = accounts.value.findIndex((record) => record.sessionToken === expiredToken)
    if (index < 0) return

    accounts.value = accounts.value.map((record, recordIndex) =>
      recordIndex === index ? { ...record, sessionToken: null } : record,
    )
    persist()
  })

  function persist() {
    saveAccountStorage({
      version: 1,
      activeAccountId: activeAccountId.value,
      accounts: accounts.value,
    })
  }

  function updateRecord(accountId: string, updater: (record: AccountRecord) => AccountRecord) {
    const index = accounts.value.findIndex((record) => record.accountId === accountId)
    if (index < 0) return

    const target = accounts.value[index]
    if (!target) return

    const next = updater(target)
    accounts.value = accounts.value.map((record, recordIndex) =>
      recordIndex === index ? next : record,
    )
  }

  function requireSession(): { record: AccountRecord; token: string } {
    const record = activeRecord.value
    if (!record?.sessionToken) {
      throw new Error('登录状态已失效，请重新绑定 UID 或使用同步码加入账号')
    }

    return { record, token: record.sessionToken }
  }

  function upsertRecord(record: AccountRecord) {
    const exists = accounts.value.some((item) => item.accountId === record.accountId)
    accounts.value = exists
      ? accounts.value.map((item) => (item.accountId === record.accountId ? record : item))
      : [...accounts.value, record]
    activeAccountId.value = record.accountId
  }

  /** 读取本地账号记录并校验当前账号会话。 */
  async function initialize(): Promise<void> {
    if (initialized.value) return

    const stored = loadAccountStorage()
    accounts.value = stored.accounts
    activeAccountId.value =
      stored.activeAccountId &&
      stored.accounts.some((record) => record.accountId === stored.activeAccountId)
        ? stored.activeAccountId
        : (stored.accounts[0]?.accountId ?? null)
    initialized.value = true

    const active = activeRecord.value
    if (!active?.sessionToken) return

    try {
      const summary = await getAccountRequest(active.sessionToken)
      updateRecord(active.accountId, (record) => ({
        ...record,
        account: summary,
        currentUid: resolveCurrentUid(summary, record.currentUid),
      }))
      persist()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const index = accounts.value.findIndex((record) => record.accountId === active.accountId)
        if (index >= 0) {
          accounts.value = accounts.value.map((record, recordIndex) =>
            recordIndex === index ? { ...record, sessionToken: null } : record,
          )
        }
        return
      }

      throw error
    }
  }

  /** 首次绑定 UID，创建平台账号；返回自动获取失败提示（成功为 null）。 */
  async function createAccount(uid: string): Promise<string | null> {
    const result = await createAccountRequest(uid)

    if (!result.sessionToken) {
      throw new ApiError('绑定结果异常，请稍后重试', {
        status: 500,
        method: 'POST',
        url: '/api/account',
      })
    }

    upsertRecord({
      accountId: result.account.accountId,
      sessionToken: result.sessionToken,
      account: result.account,
      currentUid: resolveCurrentUid(result.account, Number(uid)),
    })
    persist()
    return result.fetchMessage
  }

  /** 为当前账号新增绑定 UID，保持本地当前查看 UID 不变；返回自动获取失败提示。 */
  async function addBoundUid(uid: string): Promise<string | null> {
    const { record, token: currentToken } = requireSession()
    const result = await addBoundUidRequest(currentToken, uid)

    updateRecord(record.accountId, (item) => ({ ...item, account: result.account }))
    persist()
    return result.fetchMessage
  }

  /** 使用同步码加入账号，保存新设备会话。 */
  async function syncAccount(syncCode: string): Promise<void> {
    const result = await syncAccountRequest(syncCode)
    const existing =
      accounts.value.find((record) => record.accountId === result.account.accountId) ?? null

    upsertRecord({
      accountId: result.account.accountId,
      sessionToken: result.sessionToken,
      account: result.account,
      currentUid: resolveCurrentUid(result.account, existing?.currentUid ?? null),
    })
    persist()
  }

  /** 切换本地激活账号。 */
  function switchAccount(accountId: string): void {
    if (!accounts.value.some((record) => record.accountId === accountId)) {
      throw new Error('本机账号不存在')
    }
    if (activeAccountId.value === accountId) return

    activeAccountId.value = accountId
    persist()
  }

  /** 切换本地当前查看 UID，不请求后端。 */
  function switchUid(uid: number): void {
    const record = activeRecord.value
    if (!record) return
    if (!record.account.boundUids.some((item) => item.uid === uid)) return
    if (record.currentUid === uid) return

    updateRecord(record.accountId, (item) => ({ ...item, currentUid: uid }))
    persist()
  }

  /** 刷新当前查看 UID 的快照；成功后通知页面重新加载数据。 */
  async function refreshCurrentUid(): Promise<void> {
    const { record, token: currentToken } = requireSession()
    const uid = record.currentUid

    if (uid === null) {
      throw new Error('请先选择要查看的 UID')
    }
    if (refreshing.value) return

    refreshing.value = true

    try {
      await refreshUidRequest(currentToken, uid)
      if (
        activeRecord.value?.accountId === record.accountId &&
        activeRecord.value?.currentUid === uid
      ) {
        dataVersion.value += 1
      }
    } finally {
      refreshing.value = false
    }
  }

  /** 解绑 UID 并重新获取账号摘要，必要时修正本地当前查看 UID。 */
  async function unbindUid(uid: number): Promise<void> {
    const { record, token: currentToken } = requireSession()
    await unbindUidRequest(currentToken, uid)
    const summary = await getAccountRequest(currentToken)

    updateRecord(record.accountId, (item) => ({
      ...item,
      account: summary,
      currentUid: resolveCurrentUid(summary, item.currentUid),
    }))
    persist()
  }

  /** 删除云账号并清理本地记录，若还有其它本地账号则切换过去。 */
  async function deleteAccount(): Promise<void> {
    const { record, token: currentToken } = requireSession()
    await deleteAccountRequest(currentToken)

    const remaining = accounts.value.filter((item) => item.accountId !== record.accountId)
    accounts.value = remaining
    if (activeAccountId.value === record.accountId) {
      activeAccountId.value = remaining[0]?.accountId ?? null
    }
    persist()
  }

  /** 仅移除本地账号记录，不调用删除账号接口。 */
  function removeLocalAccount(accountId: string): void {
    if (!accounts.value.some((record) => record.accountId === accountId)) return

    const remaining = accounts.value.filter((record) => record.accountId !== accountId)
    accounts.value = remaining
    if (activeAccountId.value === accountId) {
      activeAccountId.value = remaining[0]?.accountId ?? null
    }
    persist()
  }

  /** 重新获取当前账号摘要并校正本地当前查看 UID（用于 404 未绑定修正）。 */
  async function syncAccountSummary(): Promise<void> {
    const record = activeRecord.value
    if (!record?.sessionToken) return

    const summary = await getAccountRequest(record.sessionToken)
    updateRecord(record.accountId, (item) => ({
      ...item,
      account: summary,
      currentUid: resolveCurrentUid(summary, item.currentUid),
    }))
    persist()
  }

  /** 查看当前同步码，仅在用户主动查看时调用。 */
  async function loadSyncCode(): Promise<string> {
    const { token: currentToken } = requireSession()
    return getSyncCodeRequest(currentToken)
  }

  /** 重新生成同步码，旧同步码立即失效。 */
  async function regenerateSyncCode(): Promise<string> {
    const { token: currentToken } = requireSession()
    return regenerateSyncCodeRequest(currentToken)
  }

  return {
    accounts,
    activeAccountId,
    initialized,
    refreshing,
    dataVersion,
    activeRecord,
    account,
    boundUids,
    currentUid,
    currentBinding,
    token,
    state,
    dataKey,
    initialize,
    createAccount,
    addBoundUid,
    syncAccount,
    switchAccount,
    switchUid,
    refreshCurrentUid,
    unbindUid,
    deleteAccount,
    removeLocalAccount,
    syncAccountSummary,
    loadSyncCode,
    regenerateSyncCode,
  }
})
