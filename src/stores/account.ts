import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { ApiError, setCsrfToken } from '../api/http'
import {
  addBinding as addBindingRequest,
  bindUid as bindUidRequest,
  deleteAccount as deleteAccountRequest,
  getAccount,
  getCsrfToken,
  getSyncCode as getSyncCodeRequest,
  regenerateSyncCode as regenerateSyncCodeRequest,
  refreshBinding as refreshBindingRequest,
  setPrimaryBinding,
  syncAccount as syncAccountRequest,
  unbind as unbindRequest,
} from '../api/account'
import type { AccountBinding, AccountInfo, AccountSession, PlayerOverview } from '../types'

export type AccountState = 'unknown' | 'guest' | 'ready'

/** 账号状态：会话、绑定列表、主 UID 与同步码。 */
export const useAccountStore = defineStore('account', () => {
  const state = ref<AccountState>('unknown')
  const bindings = ref<AccountBinding[]>([])
  const primaryBindingId = ref<string | null>(null)
  const hasSyncCode = ref(false)
  const syncCode = ref<string | null>(null)

  const primaryBinding = computed(
    () => bindings.value.find((binding) => binding.id === primaryBindingId.value) ?? null,
  )

  function applyAccount(account: AccountInfo) {
    bindings.value = account.bindings ?? []
    primaryBindingId.value = account.primaryBindingId ?? null
    hasSyncCode.value = account.hasSyncCode ?? false
    syncCode.value = null
  }

  function applySession(session: AccountSession) {
    bindings.value = session.bindings ?? []
    primaryBindingId.value = session.primaryBindingId ?? null
    hasSyncCode.value = session.hasSyncCode ?? false
    syncCode.value = null

    if (session.csrfToken) {
      setCsrfToken(session.csrfToken)
    }
  }

  function reset() {
    state.value = 'guest'
    bindings.value = []
    primaryBindingId.value = null
    hasSyncCode.value = false
    syncCode.value = null
    setCsrfToken(null)
  }

  /** 会话失效时回到访客状态，其余错误继续抛给调用方展示。 */
  function rethrow(err: unknown): never {
    if (err instanceof ApiError && err.status === 401) {
      reset()
    }

    throw err
  }

  async function reloadAccount() {
    applyAccount(await getAccount())
  }

  async function ensureSession() {
    if (state.value !== 'unknown') return

    try {
      const account = await getAccount()
      applyAccount(account)
      setCsrfToken(await getCsrfToken())
      state.value = 'ready'
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        reset()
        return
      }

      throw err
    }
  }

  async function bind(uid: string) {
    const session = await bindUidRequest(uid)
    applySession(session)
    state.value = 'ready'
  }

  async function sync(code: string) {
    const session = await syncAccountRequest(code)
    applySession(session)
    state.value = 'ready'
  }

  async function addBinding(uid: string): Promise<AccountBinding> {
    try {
      const binding = await addBindingRequest(uid)
      await reloadAccount()
      return binding
    } catch (err) {
      rethrow(err)
    }
  }

  async function refresh(): Promise<PlayerOverview> {
    const binding = primaryBinding.value

    if (!binding?.id) {
      throw new Error('请先绑定 UID')
    }

    try {
      const overview = await refreshBindingRequest(binding.id)
      updateBinding(overview)
      return overview
    } catch (err) {
      rethrow(err)
    }
  }

  function updateBinding(overview: PlayerOverview) {
    const index = bindings.value.findIndex((binding) => binding.id === overview.bindingId)
    if (index < 0) return

    bindings.value[index] = {
      ...bindings.value[index],
      nickname: overview.nickname,
      level: overview.level,
      characterCount: overview.characterCount,
      status: overview.status,
      lastFetchedAt: overview.lastFetchedAt,
      nextRefreshAt: overview.nextRefreshAt,
    }
  }

  async function setPrimary(bindingId: string) {
    try {
      await setPrimaryBinding(bindingId)
      primaryBindingId.value = bindingId
      bindings.value = bindings.value.map((binding) => ({
        ...binding,
        primary: binding.id === bindingId,
      }))
    } catch (err) {
      rethrow(err)
    }
  }

  async function unbind(bindingId: string) {
    try {
      await unbindRequest(bindingId)
      await reloadAccount()
    } catch (err) {
      rethrow(err)
    }
  }

  async function removeAccount() {
    try {
      await deleteAccountRequest()
      reset()
    } catch (err) {
      rethrow(err)
    }
  }

  async function loadSyncCode(): Promise<string> {
    try {
      const code = await getSyncCodeRequest()
      syncCode.value = code
      return code
    } catch (err) {
      rethrow(err)
    }
  }

  async function regenerateSyncCode(): Promise<string> {
    try {
      const code = await regenerateSyncCodeRequest()
      syncCode.value = code
      hasSyncCode.value = true
      return code
    } catch (err) {
      rethrow(err)
    }
  }

  return {
    state,
    bindings,
    primaryBindingId,
    hasSyncCode,
    syncCode,
    primaryBinding,
    ensureSession,
    bind,
    sync,
    addBinding,
    refresh,
    setPrimary,
    unbind,
    removeAccount,
    loadSyncCode,
    regenerateSyncCode,
  }
})
