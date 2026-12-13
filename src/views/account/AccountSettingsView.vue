<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { useAccountStore } from '../../stores/account'

const router = useRouter()
const store = useAccountStore()

const error = ref<string | null>(null)
const syncCode = ref<string | null>(null)
const loadingCode = ref(false)
const copied = ref(false)
const confirmRegenerate = ref(false)
const confirmUnbindId = ref<string | null>(null)
const confirmDelete = ref(false)
const deleting = ref(false)

let copiedTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  if (store.hasSyncCode) void loadCode()
})

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})

async function loadCode() {
  loadingCode.value = true
  error.value = null

  try {
    syncCode.value = await store.loadSyncCode()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '获取同步码失败'
  } finally {
    loadingCode.value = false
  }
}

async function createCode() {
  loadingCode.value = true
  error.value = null

  try {
    syncCode.value = await store.regenerateSyncCode()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '创建同步码失败'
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

  try {
    syncCode.value = await store.regenerateSyncCode()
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

async function setPrimary(bindingId?: string) {
  if (!bindingId) return

  error.value = null

  try {
    await store.setPrimary(bindingId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '切换主 UID 失败'
  }
}

async function unbind(bindingId?: string) {
  if (!bindingId) return

  if (confirmUnbindId.value !== bindingId) {
    confirmUnbindId.value = bindingId
    return
  }

  confirmUnbindId.value = null
  error.value = null

  try {
    await store.unbind(bindingId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '解绑 UID 失败'
  }
}

async function removeAccount() {
  if (!confirmDelete.value) {
    confirmDelete.value = true
    return
  }

  deleting.value = true
  error.value = null

  try {
    await store.removeAccount()
    confirmDelete.value = false
    await router.push('/account')
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除账号失败'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section class="settings">
    <p v-if="error" class="settings__error">{{ error }}</p>

    <section class="settings__block">
      <h2 class="settings__title">同步码</h2>
      <p class="settings__desc">
        在其他设备输入同步码即可恢复账号与绑定列表。重新生成后旧码立即失效，已有设备保持登录。
      </p>

      <div class="settings__code">
        <template v-if="syncCode">
          <code class="settings__code-value">{{ syncCode }}</code>
          <button type="button" class="settings__button" @click="copyCode">
            {{ copied ? '已复制' : '复制' }}
          </button>
          <button type="button" class="settings__button" @click="regenerate">
            {{ confirmRegenerate ? '确认重新生成' : '重新生成' }}
          </button>
        </template>
        <button
          v-else
          type="button"
          class="settings__button"
          :disabled="loadingCode"
          @click="store.hasSyncCode ? loadCode() : createCode()"
        >
          {{ loadingCode ? '处理中…' : store.hasSyncCode ? '查看同步码' : '创建同步码' }}
        </button>
      </div>
    </section>

    <section class="settings__block">
      <h2 class="settings__title">UID 管理</h2>

      <p v-if="store.bindings.length === 0" class="settings__desc">还没有绑定 UID。</p>

      <ul v-else class="settings__bindings">
        <li v-for="binding in store.bindings" :key="binding.id" class="settings__binding">
          <div class="settings__binding-body">
            <p class="settings__binding-uid">
              UID {{ binding.uid ?? '—' }}
              <span v-if="binding.primary" class="settings__badge">主 UID</span>
            </p>
            <p class="settings__binding-meta">
              {{ binding.nickname ?? '未知玩家' }} · {{ binding.server ?? '未知服务器' }} · 等级
              {{ binding.level ?? '—' }}
            </p>
          </div>

          <div class="settings__binding-actions">
            <button
              v-if="!binding.primary"
              type="button"
              class="settings__button"
              @click="setPrimary(binding.id)"
            >
              设为主 UID
            </button>
            <button
              type="button"
              class="settings__button settings__button--danger"
              @click="unbind(binding.id)"
            >
              {{ confirmUnbindId === binding.id ? '确认解绑' : '解绑' }}
            </button>
          </div>
        </li>
      </ul>

      <RouterLink class="settings__link" to="/account/bind?redirect=/account/settings">
        添加 UID
      </RouterLink>
    </section>

    <section class="settings__block">
      <h2 class="settings__title">删除账号</h2>
      <p class="settings__desc">
        删除后账号、绑定关系、UID 快照、同步码和全部设备会话立即删除，无法恢复。备份副本可能保留至多
        15 天。
      </p>

      <div class="settings__delete">
        <button
          type="button"
          class="settings__button settings__button--danger"
          :disabled="deleting"
          @click="removeAccount"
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

    <section class="settings__block">
      <h2 class="settings__title">隐私说明</h2>
      <p class="settings__desc">
        账号数据通过当前设备会话或同步码访问；账号、绑定、快照与同步码在删除账号时立即删除，备份副本按轮换自然清除，
        最多保留 15 天；安全与审计日志保留 15 天，普通调试与错误日志保留 7 天。
      </p>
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

.settings__error {
  padding: $space-2 $space-3;
  color: $color-danger;
  font-size: $font-size-sm;
  background-color: rgba(217, 106, 106, 0.1);
  border: 1px solid rgba(217, 106, 106, 0.3);
  border-radius: $radius-md;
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
}

.settings__binding-uid {
  display: flex;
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

.settings__binding-meta {
  color: $color-text-muted;
  font-size: $font-size-xs;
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
}

.settings__delete {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}
</style>
