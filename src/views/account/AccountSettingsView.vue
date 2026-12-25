<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { useAccountStore } from '../../stores/account'
import type { AccountRecord } from '../../types'

const router = useRouter()
const store = useAccountStore()

const error = ref<string | null>(null)
const message = ref<string | null>(null)
const syncCode = ref<string | null>(null)
const loadingCode = ref(false)
const copied = ref(false)
const confirmRegenerate = ref(false)
const confirmUnbindUid = ref<number | null>(null)
const unbindingUid = ref<number | null>(null)
const confirmRemoveId = ref<string | null>(null)
const confirmDelete = ref(false)
const deleting = ref(false)

let copiedTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => store.activeAccountId,
  () => {
    syncCode.value = null
    copied.value = false
    confirmRegenerate.value = false
    confirmUnbindUid.value = null
    unbindingUid.value = null
    confirmRemoveId.value = null
    confirmDelete.value = false
    error.value = null
    message.value = null
  },
)

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})

function recordIdentity(record: AccountRecord): string {
  const account = record.account
  if (account.defaultUid === null) return '无绑定 UID'

  return account.defaultUidNickname
    ? `${account.defaultUidNickname}（${account.defaultUid}）`
    : String(account.defaultUid)
}

async function showSyncCode() {
  loadingCode.value = true
  error.value = null
  message.value = null
  confirmRegenerate.value = false

  try {
    syncCode.value = await store.loadSyncCode()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '获取同步码失败'
  } finally {
    loadingCode.value = false
  }
}

async function regenerate() {
  if (!confirmRegenerate.value) {
    confirmRegenerate.value = true
    return
  }

  confirmRegenerate.value = false
  loadingCode.value = true
  error.value = null
  message.value = null

  try {
    syncCode.value = await store.regenerateSyncCode()
    message.value = '同步码已重新生成，旧同步码已立即失效'
  } catch (err) {
    error.value = err instanceof Error ? err.message : '重新生成同步码失败'
  } finally {
    loadingCode.value = false
  }
}

async function copyCode() {
  if (!syncCode.value) return

  try {
    await navigator.clipboard.writeText(syncCode.value)
    copied.value = true

    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    error.value = '复制失败，请手动选择复制'
  }
}

async function unbindUid(uid: number) {
  if (unbindingUid.value !== null) return

  if (confirmUnbindUid.value !== uid) {
    confirmUnbindUid.value = uid
    return
  }

  confirmUnbindUid.value = null
  unbindingUid.value = uid
  error.value = null
  message.value = null

  try {
    await store.unbindUid(uid)
    message.value = `UID ${uid} 已解绑`
  } catch (err) {
    error.value = err instanceof Error ? err.message : '解绑 UID 失败'
  } finally {
    unbindingUid.value = null
  }
}

function switchAccount(accountId: string) {
  error.value = null
  message.value = null

  try {
    store.switchAccount(accountId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '切换账号失败'
  }
}

function removeLocalAccount(accountId: string) {
  if (confirmRemoveId.value !== accountId) {
    confirmRemoveId.value = accountId
    return
  }

  confirmRemoveId.value = null
  error.value = null
  message.value = null

  try {
    store.removeLocalAccount(accountId)
    message.value = '已移除本机保存的账号，不会删除账号数据'
  } catch (err) {
    error.value = err instanceof Error ? err.message : '移除本地账号失败'
  }
}

async function deleteAccount() {
  if (!confirmDelete.value) {
    confirmDelete.value = true
    return
  }

  deleting.value = true
  error.value = null
  message.value = null

  try {
    await store.deleteAccount()
    confirmDelete.value = false
    await router.push('/account')
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除账号失败'
  } finally {
    deleting.value = false
  }
}

async function addUidOrNavigate() {
  await router.push('/account/bind?redirect=/account/settings')
}
</script>

<template>
  <section class="settings">
    <p v-if="error" class="settings__error">{{ error }}</p>
    <p v-if="message" class="settings__message">{{ message }}</p>

    <section class="settings__block">
      <h2 class="settings__title">UID 管理</h2>

      <p v-if="store.boundUids.length === 0" class="settings__desc">还没有绑定 UID。</p>

      <ul v-else class="settings__bindings">
        <li v-for="binding in store.boundUids" :key="binding.uid" class="settings__binding">
          <div class="settings__binding-body">
            <p class="settings__binding-uid">
              UID {{ binding.uid }}
              <span v-if="binding.isDefault" class="settings__badge">默认 UID</span>
            </p>
            <p class="settings__binding-meta">{{ binding.nickname ?? '未提供昵称' }}</p>
          </div>

          <div class="settings__binding-actions">
            <button
              type="button"
              class="settings__button settings__button--danger"
              :disabled="unbindingUid === binding.uid"
              @click="unbindUid(binding.uid)"
            >
              {{
                unbindingUid === binding.uid
                  ? '解绑中…'
                  : confirmUnbindUid === binding.uid
                    ? '确认解绑'
                    : '解绑'
              }}
            </button>
          </div>
        </li>
      </ul>

      <button
        v-if="store.boundUids.length < 5"
        type="button"
        class="settings__link settings__link-button"
        @click="addUidOrNavigate"
      >
        添加 UID
      </button>
      <p v-else class="settings__desc">已达到 5 个 UID 上限。</p>
    </section>

    <section class="settings__block">
      <h2 class="settings__title">同步码</h2>

      <div class="settings__code">
        <template v-if="syncCode">
          <code class="settings__code-value">{{ syncCode }}</code>
          <button type="button" class="settings__button" @click="copyCode">
            {{ copied ? '已复制' : '复制' }}
          </button>
          <button
            type="button"
            class="settings__button"
            :disabled="loadingCode"
            @click="regenerate"
          >
            {{ loadingCode ? '处理中…' : confirmRegenerate ? '确认重新生成' : '重新生成' }}
          </button>
          <button
            v-if="confirmRegenerate"
            type="button"
            class="settings__button"
            @click="confirmRegenerate = false"
          >
            取消
          </button>
        </template>
        <button
          v-else
          type="button"
          class="settings__button"
          :disabled="loadingCode"
          @click="showSyncCode"
        >
          {{ loadingCode ? '获取中…' : '查看同步码' }}
        </button>
      </div>
      <p v-if="confirmRegenerate" class="settings__desc">
        再次确认后旧同步码将立即失效，其他已登录设备不受影响。
      </p>
    </section>

    <section class="settings__block">
      <h2 class="settings__title">本机账号</h2>

      <ul class="settings__bindings">
        <li v-for="record in store.accounts" :key="record.accountId" class="settings__binding">
          <div class="settings__binding-body">
            <p class="settings__binding-uid">
              {{ recordIdentity(record) }}
              <span v-if="record.accountId === store.activeAccountId" class="settings__badge">
                当前账号
              </span>
              <span v-if="!record.sessionToken" class="settings__badge settings__badge--warning">
                登录已失效
              </span>
            </p>
            <p class="settings__binding-meta">
              已绑定 {{ record.account.boundUids.length }} 个 UID
            </p>
          </div>

          <div class="settings__binding-actions">
            <button
              v-if="record.accountId !== store.activeAccountId"
              type="button"
              class="settings__button"
              @click="switchAccount(record.accountId)"
            >
              切换
            </button>
            <button
              type="button"
              class="settings__button settings__button--danger"
              @click="removeLocalAccount(record.accountId)"
            >
              {{ confirmRemoveId === record.accountId ? '确认移除本机账号' : '移除本机账号' }}
            </button>
          </div>
        </li>
      </ul>

      <div class="settings__local-actions">
        <RouterLink class="settings__link" to="/account/bind?mode=new&redirect=/account/settings">
          绑定新账号
        </RouterLink>
        <RouterLink class="settings__link" to="/account/sync">使用同步码加入账号</RouterLink>
      </div>
    </section>

    <section class="settings__block">
      <h2 class="settings__title">删除账号</h2>
      <p class="settings__desc">
        删除后，该账号的绑定信息、角色与圣遗物数据将被永久删除且无法恢复，其他设备上的登录状态也会失效。
      </p>

      <div class="settings__delete">
        <button
          type="button"
          class="settings__button settings__button--danger"
          :disabled="deleting"
          @click="deleteAccount"
        >
          {{ deleting ? '删除中…' : confirmDelete ? '确认删除账号' : '删除账号' }}
        </button>
        <button
          v-if="confirmDelete"
          type="button"
          class="settings__button"
          @click="confirmDelete = false"
        >
          取消
        </button>
        <span v-if="confirmDelete" class="settings__desc">确认后将立即删除，且无法恢复。</span>
      </div>
    </section>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.settings {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.settings__error,
.settings__message {
  padding: $space-2 $space-3;
  font-size: $font-size-sm;
  border-radius: $radius-md;
}

.settings__error {
  color: $color-danger;
  background-color: rgba(217, 106, 106, 0.1);
  border: 1px solid rgba(217, 106, 106, 0.3);
}

.settings__message {
  color: $color-success;
  background-color: rgba(95, 191, 138, 0.1);
  border: 1px solid rgba(95, 191, 138, 0.3);
}

.settings__block {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.settings__title {
  color: $color-text-primary;
  font-size: $font-size-base;
}

.settings__desc {
  color: $color-text-muted;
  font-size: $font-size-sm;
  line-height: var(--line-height-base);
}

.settings__info {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: $space-3;
  margin: 0;
}

.settings__info-item {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;

  dt {
    color: $color-text-muted;
    font-size: $font-size-xs;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
    font-size: $font-size-sm;
    overflow-wrap: anywhere;
  }
}

.settings__code {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.settings__code-value {
  padding: $space-2 $space-4;
  color: $color-accent;
  font-family: $font-family-base;
  font-size: $font-size-lg;
  letter-spacing: 0.08em;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.settings__button {
  padding: $space-2 $space-4;
  color: $color-text-primary;
  font: inherit;
  font-size: $font-size-sm;
  background-color: transparent;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;

  &:hover {
    border-color: $color-accent;
    color: $color-accent;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.settings__button--danger {
  color: $color-danger;
  border-color: rgba(217, 106, 106, 0.4);

  &:hover {
    color: $color-danger;
    border-color: $color-danger;
  }
}

.settings__bindings {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  margin: 0;
  padding: 0;
  list-style: none;
}

.settings__binding {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
  padding: $space-3;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.settings__binding-body {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;
}

.settings__binding-uid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.settings__badge {
  padding: 0 $space-2;
  color: $color-accent;
  font-size: $font-size-xs;
  background-color: $color-accent-soft;
  border-radius: $radius-full;
}

.settings__badge--warning {
  color: $color-warning;
  background-color: rgba(224, 182, 92, 0.12);
}

.settings__binding-meta {
  color: $color-text-muted;
  font-size: $font-size-xs;
  overflow-wrap: anywhere;
}

.settings__binding-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.settings__link {
  align-self: flex-start;
  color: $color-accent;
  font-size: $font-size-sm;

  &:hover {
    color: $color-accent-strong;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.settings__link-button {
  padding: 0;
  font: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
}

.settings__local-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-4;
}

.settings__delete {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}
</style>
