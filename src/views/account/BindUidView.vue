<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import { useAccountStore } from '../../stores/account'

const route = useRoute()
const router = useRouter()
const store = useAccountStore()

const uid = ref('')
const submitting = ref(false)
const error = ref<string | null>(null)

const redirect = computed(() => {
  const value = route.query.redirect

  return typeof value === 'string' && value.startsWith('/') ? value : '/account'
})

const isValid = computed(() => /^\d{9}$/.test(uid.value.trim()))

async function submit() {
  if (!isValid.value) {
    error.value = '请输入 9 位数字的原神 UID'
    return
  }

  submitting.value = true
  error.value = null

  try {
    await store.bind(uid.value.trim())
    await router.push(redirect.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '绑定 UID 失败'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="bind-page">
    <h1 class="bind-page__title">绑定 UID</h1>
    <p class="bind-page__hint">
      输入你的原神 UID，首次绑定会自动创建账号，当前设备将保持登录状态。UID 归属由你自行确认。
    </p>

    <form class="bind-page__form" @submit.prevent="submit">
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
        {{ submitting ? '绑定中…' : '绑定并进入账号' }}
      </button>
    </form>

    <p class="bind-page__links">
      <RouterLink to="/account/sync">已有同步码？使用同步码</RouterLink>
      <span class="bind-page__divider">·</span>
      <RouterLink to="/account">返回个人数据</RouterLink>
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

.bind-page__hint {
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
  font-size: $font-size-sm;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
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
}

.bind-page__divider {
  color: $color-text-muted;
}
</style>
