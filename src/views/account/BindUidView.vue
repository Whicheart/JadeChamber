<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import { useAccountStore } from '../../stores/account'

const route = useRoute()
const router = useRouter()
const store = useAccountStore()

const uid = ref('')
const submitting = ref(false)
const initializing = ref(true)
const error = ref<string | null>(null)
const fetchMessage = ref<string | null>(null)
const success = ref(false)

const isAddMode = computed(() => route.query.mode !== 'new' && store.state === 'ready')

const redirect = computed(() => {
  const value = route.query.redirect

  if (typeof value === 'string' && value.startsWith('/')) {
    return value
  }

  return isAddMode.value ? '/account/settings' : '/account'
})

const isValid = computed(() => /^\d{9}$/.test(uid.value.trim()))

onMounted(async () => {
  try {
    await store.initialize()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载账号失败'
  } finally {
    initializing.value = false
  }
})

async function submit() {
  if (initializing.value) return

  const value = uid.value.trim()
  if (!isValid.value) {
    error.value = '请输入 9 位数字的原神 UID'
    return
  }

  submitting.value = true
  error.value = null
  fetchMessage.value = null
  success.value = false

  try {
    const message = isAddMode.value
      ? await store.addBoundUid(value)
      : await store.createAccount(value)

    if (message !== null) {
      success.value = true
      fetchMessage.value = message
      return
    }

    await router.push(redirect.value)
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : isAddMode.value ? '添加 UID 失败' : '绑定 UID 失败'
  } finally {
    submitting.value = false
  }
}

async function continueToAccount() {
  await router.push(redirect.value)
}
</script>

<template>
  <section class="bind-page">
    <h1 class="bind-page__title">{{ isAddMode ? '添加 UID' : '绑定 UID' }}</h1>

    <p v-if="isAddMode && store.account" class="bind-page__account">
      当前已绑定 {{ store.boundUids.length }} 个 UID
    </p>

    <p v-if="initializing" class="bind-page__status">正在加载账号信息…</p>

    <form v-else class="bind-page__form" @submit.prevent="submit">
      <label class="bind-page__field">
        <span class="bind-page__label">原神 UID</span>
        <input
          v-model="uid"
          class="bind-page__input"
          type="text"
          inputmode="numeric"
          maxlength="9"
          placeholder="例如 100000001"
          autocomplete="off"
        />
      </label>

      <p v-if="error" class="bind-page__error">{{ error }}</p>

      <button type="submit" class="bind-page__submit" :disabled="submitting">
        {{ submitting ? (isAddMode ? '添加中…' : '绑定中…') : isAddMode ? '添加绑定' : '绑定账号' }}
      </button>
    </form>

    <div v-if="success" class="bind-page__result">
      <p class="bind-page__notice">
        {{
          isAddMode
            ? `UID ${uid.trim()} 已添加到当前账号，但本次自动获取数据失败：${fetchMessage}`
            : `账号已创建并绑定 UID ${uid.trim()}，但本次自动获取数据失败：${fetchMessage}`
        }}
      </p>
      <p class="bind-page__result-hint">绑定已经生效，可稍后在个人数据页手动刷新。</p>
      <button type="button" class="bind-page__submit" @click="continueToAccount">继续</button>
    </div>

    <p class="bind-page__links">
      <template v-if="isAddMode">
        <RouterLink :to="redirect">返回</RouterLink>
      </template>
      <template v-else>
        <RouterLink to="/account/sync">已有同步码？使用同步码</RouterLink>
        <span class="bind-page__divider">·</span>
        <RouterLink to="/account">返回个人数据</RouterLink>
      </template>
    </p>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.bind-page {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  max-width: 560px;
  padding: $space-4 0;
}

.bind-page__title {
  color: $color-text-primary;
  font-family: $font-family-base;
  font-size: $font-size-2xl;
}

.bind-page__hint,
.bind-page__account,
.bind-page__status {
  color: $color-text-secondary;
  font-size: $font-size-sm;
  line-height: var(--line-height-base);
}

.bind-page__form {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-5;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.bind-page__field {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.bind-page__label {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.bind-page__input {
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

.bind-page__error {
  color: $color-danger;
  font-size: $font-size-sm;
}

.bind-page__submit {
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

.bind-page__result {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  align-items: flex-start;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.bind-page__notice {
  color: $color-warning;
  font-size: $font-size-sm;
  line-height: var(--line-height-base);
}

.bind-page__result-hint {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.bind-page__links {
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

.bind-page__divider {
  color: $color-text-muted;
}
</style>
