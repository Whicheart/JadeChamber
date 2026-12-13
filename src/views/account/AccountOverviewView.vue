<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import { getOverview } from '../../api/account'
import { useAccountStore } from '../../stores/account'
import type { PlayerOverview } from '../../types'
import {
  formatDateTime,
  formatNextRefresh,
  formatStatus,
  isRefreshReady,
} from '../../utils/accountFormat'

const store = useAccountStore()

const overview = ref<PlayerOverview | null>(null)
const loading = ref(false)
const refreshing = ref(false)
const error = ref<string | null>(null)
const now = ref(Date.now())

let timer: ReturnType<typeof setInterval> | undefined

const binding = computed(() => store.primaryBinding)
const statusText = computed(() => formatStatus(overview.value?.status ?? binding.value?.status))
const refreshReady = computed(() =>
  isRefreshReady(overview.value?.nextRefreshAt ?? binding.value?.nextRefreshAt, now.value),
)
const nextRefreshText = computed(() =>
  formatNextRefresh(overview.value?.nextRefreshAt ?? binding.value?.nextRefreshAt, now.value),
)

async function load() {
  const id = binding.value?.id

  if (!id) {
    overview.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    overview.value = await getOverview(id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载账号总览失败'
  } finally {
    loading.value = false
  }
}

async function refresh() {
  refreshing.value = true
  error.value = null

  try {
    overview.value = await store.refresh()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '刷新数据失败'
  } finally {
    refreshing.value = false
  }
}

async function switchBinding(event: Event) {
  const id = (event.target as HTMLSelectElement).value

  if (!id || id === store.primaryBindingId) return

  try {
    await store.setPrimary(id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '切换 UID 失败'
  }
}

onMounted(() => {
  void load()
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

watch(
  () => store.primaryBindingId,
  () => void load(),
)
</script>

<template>
  <section class="overview">
    <div v-if="store.bindings.length === 0" class="overview__empty">
      <p>当前账号还没有绑定 UID。</p>
      <RouterLink class="overview__link" to="/account/bind?redirect=/account">绑定 UID</RouterLink>
    </div>

    <p v-else-if="loading" class="overview__state">加载中…</p>

    <p v-else-if="error" class="overview__state overview__state--error">{{ error }}</p>

    <template v-else>
      <header class="overview__header">
        <div>
          <h2 class="overview__name">
            {{ overview?.nickname ?? binding?.nickname ?? '未知玩家' }}
          </h2>
          <p class="overview__meta">
            UID {{ overview?.uid ?? binding?.uid ?? '—' }} ·
            {{ overview?.server ?? binding?.server ?? '—' }}
          </p>
        </div>

        <select
          v-if="store.bindings.length > 1"
          class="overview__select"
          :value="store.primaryBindingId ?? ''"
          @change="switchBinding"
        >
          <option v-for="item in store.bindings" :key="item.id" :value="item.id">
            {{ item.uid }}（{{ item.nickname ?? '未命名' }}）
          </option>
        </select>
      </header>

      <p v-if="statusText" class="overview__notice">{{ statusText }}</p>

      <dl class="overview__info">
        <div class="overview__info-item">
          <dt>冒险等阶</dt>
          <dd>{{ overview?.level ?? binding?.level ?? '—' }}</dd>
        </div>
        <div class="overview__info-item">
          <dt>世界等级</dt>
          <dd>{{ overview?.worldLevel ?? '—' }}</dd>
        </div>
        <div class="overview__info-item">
          <dt>展示柜</dt>
          <dd>{{ overview?.showcaseOpen ? '已公开' : '未公开' }}</dd>
        </div>
        <div class="overview__info-item">
          <dt>展示角色</dt>
          <dd>{{ overview?.characterCount ?? binding?.characterCount ?? '—' }}</dd>
        </div>
        <div class="overview__info-item">
          <dt>最近更新</dt>
          <dd>{{ formatDateTime(overview?.lastFetchedAt ?? binding?.lastFetchedAt) }}</dd>
        </div>
        <div class="overview__info-item">
          <dt>签名</dt>
          <dd>{{ overview?.signature || '—' }}</dd>
        </div>
      </dl>

      <div class="overview__actions">
        <button
          type="button"
          class="overview__refresh"
          :disabled="!refreshReady || refreshing"
          @click="refresh"
        >
          {{ refreshing ? '刷新中…' : '刷新数据' }}
        </button>
        <span class="overview__hint">{{ nextRefreshText }}</span>
        <RouterLink class="overview__settings" to="/account/settings">账号设置</RouterLink>
      </div>

      <div class="overview__entries">
        <RouterLink class="overview__entry" to="/account/characters">
          <span class="overview__entry-title">角色练度</span>
          <span class="overview__entry-desc">查看展示柜角色的面板与配装</span>
        </RouterLink>
        <RouterLink class="overview__entry" to="/account/artifacts">
          <span class="overview__entry-title">圣遗物背包</span>
          <span class="overview__entry-desc">按卡片查看已装备的圣遗物</span>
        </RouterLink>
      </div>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.overview {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.overview__empty {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  align-items: flex-start;
  padding: $space-6;
  color: $color-text-secondary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.overview__link {
  padding: $space-2 $space-5;
  color: $color-bg-base;
  font-size: $font-size-sm;
  background-color: $color-accent;
  border-radius: $radius-full;

  &:hover {
    background-color: $color-accent-strong;
  }
}

.overview__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.overview__state--error {
  color: $color-danger;
}

.overview__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}

.overview__name {
  color: $color-text-primary;
  font-size: $font-size-xl;
}

.overview__meta {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.overview__select {
  height: 36px;
  padding: 0 $space-3;
  color: $color-text-primary;
  font: inherit;
  font-size: $font-size-sm;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.overview__notice {
  padding: $space-2 $space-3;
  color: $color-warning;
  font-size: $font-size-sm;
  background-color: rgba(224, 182, 92, 0.1);
  border: 1px solid rgba(224, 182, 92, 0.3);
  border-radius: $radius-md;
}

.overview__info {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: $space-3;
  margin: 0;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.overview__info-item {
  display: flex;
  flex-direction: column;
  gap: $space-1;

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

.overview__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
}

.overview__refresh {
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

.overview__hint {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.overview__settings {
  margin-left: auto;
  color: $color-text-secondary;
  font-size: $font-size-sm;

  &:hover {
    color: $color-accent;
  }
}

.overview__entries {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: $space-3;
}

.overview__entry {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  padding: $space-4;
  color: inherit;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
  transition:
    border-color $transition-base,
    box-shadow $transition-base;

  &:hover {
    border-color: $color-accent;
    box-shadow: $shadow-glow;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.overview__entry-title {
  color: $color-text-primary;
  font-size: $font-size-base;
}

.overview__entry-desc {
  color: $color-text-muted;
  font-size: $font-size-xs;
}
</style>
