<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { useAccountStore } from '../../stores/account'

const router = useRouter()
const store = useAccountStore()

const syncCode = ref('')
const submitting = ref(false)
const initializing = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    await store.initialize()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载本地账号失败'
  } finally {
    initializing.value = false
  }
})

async function submit() {
  if (initializing.value) return

  const code = syncCode.value.trim()

  if (!code) {
    error.value = '请输入同步码'
    return
  }

  submitting.value = true
  error.value = null

  try {
    await store.syncAccount(code)
    await router.push('/account')
  } catch (err) {
    error.value = err instanceof Error ? err.message : '同步账号失败'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="sync-page">
    <h1 class="sync-page__title">同步账号</h1>
    <p class="sync-page__hint">
      输入同步码即可在当前设备加入对应账号，其他设备上的登录状态不受影响。同步码可在账号设置中查看或重新生成，输入时请保持原有大小写。
    </p>

    <p v-if="initializing" class="sync-page__status">正在加载账号信息…</p>

    <form v-else class="sync-page__form" @submit.prevent="submit">
      <label class="sync-page__field">
        <span class="sync-page__label">同步码</span>
        <input
          v-model="syncCode"
          class="sync-page__input"
          type="text"
          placeholder="请输入同步码"
          autocomplete="off"
        />
      </label>

      <p v-if="error" class="sync-page__error">{{ error }}</p>

      <button type="submit" class="sync-page__submit" :disabled="submitting">
        {{ submitting ? '同步中…' : '同步并进入账号' }}
      </button>
    </form>

    <p class="sync-page__links">
      <RouterLink to="/account/bind?mode=new">绑定新的账号</RouterLink>
      <span class="sync-page__divider">·</span>
      <RouterLink to="/account">返回个人数据</RouterLink>
    </p>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.sync-page {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  max-width: 560px;
  padding: $space-4 0;
}

.sync-page__title {
  color: $color-text-primary;
  font-family: $font-family-base;
  font-size: $font-size-2xl;
}

.sync-page__hint {
  color: $color-text-secondary;
  font-size: $font-size-sm;
  line-height: var(--line-height-base);
}

.sync-page__status {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.sync-page__form {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-5;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.sync-page__field {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.sync-page__label {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.sync-page__input {
  height: 40px;
  padding: 0 $space-3;
  color: $color-text-primary;
  font: inherit;
  font-size: $font-size-sm;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  outline: none;

  &:focus {
    border-color: $color-accent;
    box-shadow: $shadow-glow;
  }

  &::placeholder {
    color: $color-text-muted;
  }
}

.sync-page__error {
  color: $color-danger;
  font-size: $font-size-sm;
}

.sync-page__submit {
  align-self: flex-start;
  padding: $space-2 $space-5;
  color: $color-bg-base;
  font: inherit;
  font-size: $font-size-sm;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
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

.sync-page__links {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
  color: $color-text-secondary;
  font-size: $font-size-sm;

  a:hover {
    color: $color-accent;
  }

  a:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.sync-page__divider {
  color: $color-text-muted;
}
</style>
