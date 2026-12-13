<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

import { useAccountStore } from '../stores/account'

const store = useAccountStore()
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    await store.ensureSession()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载账号失败'
  }
})
</script>

<template>
  <section class="account-layout">
    <header class="account-layout__header">
      <h1 class="account-layout__title">个人数据</h1>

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
      <p class="account-layout__guest-text">绑定原神 UID 后，即可查看展示柜角色与圣遗物。</p>
      <div class="account-layout__actions">
        <RouterLink class="account-layout__primary" to="/account/bind">绑定 UID</RouterLink>
        <RouterLink class="account-layout__secondary" to="/account/sync">使用同步码</RouterLink>
      </div>
    </div>

    <p v-else-if="error" class="account-layout__error">{{ error }}</p>

    <RouterView v-else />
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

.account-layout__error {
  color: $color-danger;
}
</style>
