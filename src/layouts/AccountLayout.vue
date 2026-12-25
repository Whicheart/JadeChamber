<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

import { useAccountStore } from '../stores/account'

const store = useAccountStore()
const initError = ref<string | null>(null)
const error = ref<string | null>(null)
const message = ref<string | null>(null)

let messageTimer: ReturnType<typeof setTimeout> | undefined

onMounted(async () => {
  try {
    await store.initialize()
  } catch (err) {
    initError.value = err instanceof Error ? err.message : '加载账号失败'
  }
})

onBeforeUnmount(() => {
  if (messageTimer) clearTimeout(messageTimer)
})

function switchUid(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  if (!Number.isInteger(value)) return

  error.value = null
  message.value = null

  try {
    store.switchUid(value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '切换 UID 失败'
  }
}

async function refresh() {
  error.value = null
  message.value = null

  try {
    await store.refreshCurrentUid()
    message.value = '刷新成功，数据已更新'
    if (messageTimer) clearTimeout(messageTimer)
    messageTimer = setTimeout(() => {
      message.value = null
    }, 3000)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '刷新数据失败'
  }
}
</script>

<template>
  <section class="account-layout">
    <header class="account-layout__header">
      <div class="account-layout__heading">
        <h1 class="account-layout__title">个人数据</h1>
      </div>

      <nav class="account-layout__nav">
        <RouterLink
          to="/account"
          class="account-layout__link"
          active-class="is-active"
          exact-active-class="is-active"
        >
          账号总览
        </RouterLink>
        <RouterLink to="/account/characters" class="account-layout__link" active-class="is-active">
          角色练度
        </RouterLink>
        <RouterLink to="/account/artifacts" class="account-layout__link" active-class="is-active">
          圣遗物背包
        </RouterLink>
        <RouterLink to="/account/settings" class="account-layout__link" active-class="is-active">
          账号设置
        </RouterLink>
      </nav>
    </header>

    <p v-if="store.state === 'unknown'" class="account-layout__state">加载中…</p>

    <div v-else-if="store.state === 'guest'" class="account-layout__guest">
      <p class="account-layout__guest-text">
        绑定原神 UID 后，即可查看玩家资料、展示柜角色与圣遗物。
      </p>
      <div class="account-layout__actions">
        <RouterLink class="account-layout__primary" to="/account/bind">绑定 UID</RouterLink>
        <RouterLink class="account-layout__secondary" to="/account/sync">使用同步码</RouterLink>
      </div>
    </div>

    <div v-else-if="store.state === 'expired'" class="account-layout__guest">
      <p class="account-layout__guest-text">
        登录状态已失效，请重新使用同步码加入账号，或重新绑定 UID。
      </p>
      <div class="account-layout__actions">
        <RouterLink class="account-layout__primary" to="/account/sync">使用同步码</RouterLink>
        <RouterLink class="account-layout__secondary" to="/account/bind">重新绑定 UID</RouterLink>
      </div>
    </div>

    <template v-else>
      <div v-if="initError" class="account-layout__banner account-layout__banner--error">
        {{ initError }}
      </div>

      <div class="account-layout__toolbar">
        <!-- <span class="account-layout__identity">{{ identity }}</span> -->

        <select
          v-if="store.boundUids.length"
          class="account-layout__select"
          :value="store.currentUid ?? ''"
          @change="switchUid"
        >
          <option v-if="store.currentUid === null" value="" disabled>选择要查看的 UID</option>
          <option v-for="item in store.boundUids" :key="item.uid" :value="item.uid">
            {{ item.nickname ? `${item.nickname}（${item.uid}）` : item.uid
            }}{{ item.isDefault ? ' · 默认' : '' }}
          </option>
        </select>
        <RouterLink v-else class="account-layout__add" to="/account/bind"> 绑定 UID </RouterLink>

        <button
          type="button"
          class="account-layout__refresh"
          :disabled="store.refreshing || store.currentUid === null"
          @click="refresh"
        >
          {{ store.refreshing ? '刷新中…' : '刷新当前 UID' }}
        </button>
      </div>

      <div v-if="error" class="account-layout__banner account-layout__banner--error">
        {{ error }}
      </div>
      <div v-if="message" class="account-layout__banner">{{ message }}</div>

      <RouterView />
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.account-layout {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  padding-top: $space-2;
}

.account-layout__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: $space-3;
  padding-bottom: $space-3;
  border-bottom: 1px solid $color-border;
}

.account-layout__heading {
  display: flex;
  align-items: baseline;
  gap: $space-3;
}

.account-layout__title {
  color: $color-text-primary;
  font-family: $font-family-base;
  font-size: $font-size-2xl;
}

.account-layout__nav {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.account-layout__link {
  padding: $space-1 $space-3;
  color: $color-text-secondary;
  font-size: $font-size-sm;
  border-radius: $radius-full;

  &:hover {
    color: $color-text-primary;
    background-color: $color-accent-soft;
  }

  &.is-active {
    color: $color-accent;
    background-color: $color-accent-soft;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.account-layout__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
  padding: $space-3;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.account-layout__identity {
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.account-layout__select {
  height: 36px;
  max-width: 100%;
  padding: 0 $space-3;
  color: $color-text-primary;
  font: inherit;
  font-size: $font-size-sm;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.account-layout__refresh,
.account-layout__add {
  padding: $space-1 $space-4;
  font: inherit;
  font-size: $font-size-sm;
  border-radius: $radius-full;
}

.account-layout__refresh {
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  cursor: pointer;

  &:hover {
    background-color: $color-accent-strong;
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

.account-layout__add {
  color: $color-accent;
  border: 1px solid $color-border;

  &:hover {
    background-color: $color-accent-soft;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.account-layout__banner {
  padding: $space-2 $space-3;
  color: $color-success;
  font-size: $font-size-sm;
  background-color: rgba(95, 191, 138, 0.1);
  border: 1px solid rgba(95, 191, 138, 0.3);
  border-radius: $radius-md;
}

.account-layout__banner--error {
  color: $color-danger;
  background-color: rgba(217, 106, 106, 0.1);
  border-color: rgba(217, 106, 106, 0.3);
}

.account-layout__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.account-layout__guest {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  align-items: flex-start;
  padding: $space-6;
  color: $color-text-secondary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.account-layout__guest-text {
  color: $color-text-secondary;
}

.account-layout__actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.account-layout__primary,
.account-layout__secondary {
  padding: $space-2 $space-5;
  font-size: $font-size-sm;
  border-radius: $radius-full;

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.account-layout__primary {
  color: $color-bg-base;
  background-color: $color-accent;

  &:hover {
    background-color: $color-accent-strong;
  }
}

.account-layout__secondary {
  color: $color-accent;
  border: 1px solid $color-border;

  &:hover {
    background-color: $color-accent-soft;
  }
}
</style>
