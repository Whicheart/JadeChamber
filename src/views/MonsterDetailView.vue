<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getMonsterBaseInfo } from '../api/monster'
import AttributePanel from '../components/AttributePanel.vue'
import MonsterOverviewSection from '../components/MonsterOverviewSection.vue'
import MonsterResistanceSection from '../components/MonsterResistanceSection.vue'
import { useDetailBack } from '../composables/useDetailBack'
import type { MonsterBaseInfoResponse } from '../types'
import {
  buildMonsterAttributeItems,
  buildMonsterResistanceItems,
  MONSTER_MAX_LEVEL,
  splitMonsterDescription,
} from '../utils/monsterStats'
import { formatRichText } from '../utils/richText'

const DEFAULT_LEVEL = 90

const route = useRoute()
const { goBack } = useDetailBack('/monsters')

const monster = ref<MonsterBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const level = ref(DEFAULT_LEVEL)

const monsterId = computed(() => {
  const raw = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  const parsed = Number(raw)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
})

const attributeItems = computed(() => buildMonsterAttributeItems(monster.value, level.value))
const resistanceItems = computed(() => buildMonsterResistanceItems(monster.value))
const descriptions = computed(() => splitMonsterDescription(monster.value?.description))

let requestId = 0

async function load() {
  const id = monsterId.value
  const currentId = ++requestId

  if (id == null) {
    monster.value = null
    loading.value = false
    error.value = '怪物不存在'
    return
  }

  loading.value = true
  error.value = null

  try {
    const data = await getMonsterBaseInfo(id)
    if (currentId !== requestId) return

    monster.value = data
  } catch (err) {
    if (currentId !== requestId) return

    monster.value = null
    error.value = err instanceof Error ? err.message : '获取怪物详情失败'
  } finally {
    if (currentId === requestId) loading.value = false
  }
}

watch(
  monsterId,
  () => {
    monster.value = null
    level.value = DEFAULT_LEVEL
    error.value = null
    void load()
  },
  { immediate: true },
)
</script>

<template>
  <section class="monster-detail">
    <header class="monster-detail__header">
      <button type="button" class="monster-detail__back" @click="goBack">
        <span class="monster-detail__back-icon"></span>
      </button>
    </header>

    <p v-if="loading" class="monster-detail__state">加载中…</p>

    <div v-else-if="error" class="monster-detail__state monster-detail__state--error">
      <p>{{ error }}</p>
      <button type="button" class="monster-detail__retry" @click="load">重试</button>
    </div>

    <template v-else-if="monster">
      <MonsterOverviewSection :monster="monster" />

      <AttributePanel v-model:level="level" :max="MONSTER_MAX_LEVEL" :items="attributeItems" />

      <MonsterResistanceSection :items="resistanceItems" />

      <section v-if="descriptions.length" class="monster-detail__section">
        <h2 class="monster-detail__section-title">描述</h2>
        <div class="monster-detail__description">
          <p
            v-for="(paragraph, index) in descriptions"
            :key="index"
            class="monster-detail__paragraph"
            v-html="formatRichText(paragraph)"
          ></p>
        </div>
      </section>

      <p v-else class="monster-detail__state">暂无描述</p>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.monster-detail {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  margin: 0 auto;
}

.monster-detail__header {
  display: flex;
  align-items: center;
}

.monster-detail__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: $color-text-secondary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;
  transition:
    color $transition-base,
    border-color $transition-base;

  &:hover {
    color: $color-accent;
    border-color: $color-accent;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.monster-detail__back-icon {
  width: 20px;
  height: 20px;
  background-color: currentColor;
  mask: url('../assets/icon/UI_BtnIcon_Back.svg') center / contain no-repeat;
}

.monster-detail__section {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.monster-detail__section-title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.monster-detail__description {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.monster-detail__paragraph {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.monster-detail__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.monster-detail__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.monster-detail__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}
</style>
