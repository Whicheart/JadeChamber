import { describe, expect, it } from 'vitest'

import type { AccountRecord, AccountResponse, AccountStorageData } from '../types'
import {
  ACCOUNT_STORAGE_KEY,
  loadAccountStorage,
  saveAccountStorage,
} from '../utils/accountStorage'
import type { AccountStorageLike } from '../utils/accountStorage'

function memoryStorage(initial: Record<string, string> = {}): AccountStorageLike {
  const data = new Map(Object.entries(initial))

  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

function account(accountId = 'account-1'): AccountResponse {
  return {
    accountId,
    defaultUid: 100000001,
    defaultUidNickname: '测试玩家',
    boundUids: [{ uid: 100000001, nickname: '测试玩家', isDefault: true }],
  }
}

function record(accountId = 'account-1', token: string | null = 'token-1'): AccountRecord {
  return {
    accountId,
    sessionToken: token,
    account: account(accountId),
    currentUid: 100000001,
  }
}

function storageData(overrides: Partial<AccountStorageData> = {}): AccountStorageData {
  return {
    version: 1,
    activeAccountId: 'account-1',
    accounts: [record()],
    ...overrides,
  }
}

describe('accountStorage', () => {
  it('returns empty data when nothing is stored', () => {
    expect(loadAccountStorage(memoryStorage())).toEqual({
      version: 1,
      activeAccountId: null,
      accounts: [],
    })
  })

  it('round-trips saved account records', () => {
    const storage = memoryStorage()
    const data = storageData({
      accounts: [record(), record('account-2', null)],
      activeAccountId: 'account-2',
    })

    saveAccountStorage(data, storage)

    expect(loadAccountStorage(storage)).toEqual(data)
  })

  it('ignores invalid JSON and invalid storage versions', () => {
    expect(loadAccountStorage(memoryStorage({ [ACCOUNT_STORAGE_KEY]: '{invalid' }))).toEqual({
      version: 1,
      activeAccountId: null,
      accounts: [],
    })

    expect(
      loadAccountStorage(
        memoryStorage({
          [ACCOUNT_STORAGE_KEY]: JSON.stringify({
            version: 2,
            activeAccountId: null,
            accounts: [],
          }),
        }),
      ),
    ).toEqual({ version: 1, activeAccountId: null, accounts: [] })
  })

  it('filters invalid records and duplicate account ids', () => {
    const valid = record()
    const invalid = {
      ...record('account-2'),
      account: { ...account('account-2'), boundUids: 'bad' },
    }
    const duplicate = record('account-1', 'token-2')

    const loaded = loadAccountStorage(
      memoryStorage({
        [ACCOUNT_STORAGE_KEY]: JSON.stringify({
          version: 1,
          activeAccountId: 'account-3',
          accounts: [valid, invalid, duplicate, record('account-3')],
        }),
      }),
    )

    expect(loaded.accounts).toEqual([valid, record('account-3')])
    expect(loaded.activeAccountId).toBe('account-3')
  })

  it('clears active account id when the record is missing', () => {
    const loaded = loadAccountStorage(
      memoryStorage({
        [ACCOUNT_STORAGE_KEY]: JSON.stringify(storageData({ activeAccountId: 'missing-account' })),
      }),
    )

    expect(loaded.activeAccountId).toBeNull()
    expect(loaded.accounts).toHaveLength(1)
  })

  it('returns empty data when storage read throws', () => {
    const storage: AccountStorageLike = {
      getItem: () => {
        throw new Error('storage blocked')
      },
      setItem: () => undefined,
    }

    expect(loadAccountStorage(storage)).toEqual({
      version: 1,
      activeAccountId: null,
      accounts: [],
    })
  })
})
