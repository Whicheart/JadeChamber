import type { AccountRecord, AccountResponse, AccountStorageData, BoundUid } from '../types'

export const ACCOUNT_STORAGE_KEY = 'jadechamber:account'

export interface AccountStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isNullableUid(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isInteger(value) && value > 0)
}

function isBoundUid(value: unknown): value is BoundUid {
  return (
    isObject(value) &&
    typeof value.uid === 'number' &&
    Number.isInteger(value.uid) &&
    value.uid > 0 &&
    isNullableString(value.nickname) &&
    typeof value.isDefault === 'boolean'
  )
}

function isAccountResponse(value: unknown): value is AccountResponse {
  return (
    isObject(value) &&
    typeof value.accountId === 'string' &&
    value.accountId.length > 0 &&
    isNullableUid(value.defaultUid) &&
    isNullableString(value.defaultUidNickname) &&
    Array.isArray(value.boundUids) &&
    value.boundUids.every(isBoundUid)
  )
}

function isAccountRecord(value: unknown): value is AccountRecord {
  return (
    isObject(value) &&
    typeof value.accountId === 'string' &&
    isNullableString(value.sessionToken) &&
    isAccountResponse(value.account) &&
    value.account.accountId === value.accountId &&
    isNullableUid(value.currentUid)
  )
}

function emptyStorage(): AccountStorageData {
  return { version: 1, activeAccountId: null, accounts: [] }
}

function normalizeStorage(value: unknown): AccountStorageData {
  if (!isObject(value) || value.version !== 1 || !Array.isArray(value.accounts)) {
    return emptyStorage()
  }

  const seen = new Set<string>()
  const accounts: AccountRecord[] = []

  for (const item of value.accounts) {
    if (!isAccountRecord(item) || seen.has(item.accountId)) continue

    seen.add(item.accountId)
    accounts.push(item)
  }

  const activeAccountId =
    typeof value.activeAccountId === 'string' && seen.has(value.activeAccountId)
      ? value.activeAccountId
      : null

  return { version: 1, activeAccountId, accounts }
}

/** 读取本地账号记录；结构不完整或解析失败时按无记录处理。 */
export function loadAccountStorage(storage: AccountStorageLike = localStorage): AccountStorageData {
  let raw: string | null

  try {
    raw = storage.getItem(ACCOUNT_STORAGE_KEY)
  } catch {
    return emptyStorage()
  }

  if (!raw) return emptyStorage()

  try {
    return normalizeStorage(JSON.parse(raw) as unknown)
  } catch {
    return emptyStorage()
  }
}

/** 保存本地账号记录，写入失败时由调用方处理异常。 */
export function saveAccountStorage(
  data: AccountStorageData,
  storage: AccountStorageLike = localStorage,
): void {
  storage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(data))
}
