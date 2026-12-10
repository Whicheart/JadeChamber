<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getWeaponBaseInfo } from '../api/weapon'
import AttributePanel from '../components/AttributePanel.vue'
import BreakthroughMaterialCalculator from '../components/BreakthroughMaterialCalculator.vue'
import WeaponAffixSection from '../components/WeaponAffixSection.vue'
import WeaponOverviewSection from '../components/WeaponOverviewSection.vue'
import { useDetailBack } from '../composables/useDetailBack'
import type { WeaponBaseInfoResponse } from '../types'
import { formatRichText } from '../utils/richText'
import { buildWeaponBreakthroughStages } from '../utils/weaponBreakthrough'
import { buildWeaponAttributeItems } from '../utils/weaponStats'

const route = useRoute()
const { goBack } = useDetailBack('/weapons')

const weapon = ref<WeaponBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const level = ref(90)

const weaponId = computed(() => {
  const raw = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  const parsed = Number(raw)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
})

const attributeItems = computed(() =>
  weapon.value ? buildWeaponAttributeItems(weapon.value, level.value) : [],
)

const breakthroughStages = computed(() =>
  buildWeaponBreakthroughStages(weapon.value?.materials ?? []),
)

const stories = computed(() => weapon.value?.stories ?? [])

async function load() {
  const id = weaponId.value
  if (id == null) {
    weapon.value = null
    loading.value = false
    error.value = '武器不存在'
    return
  }

  loading.value = true
  error.value = null

  try {
    weapon.value = await getWeaponBaseInfo(id)
  } catch (err) {
    weapon.value = null
    error.value = err instanceof Error ? err.message : '获取武器详情失败'
  } finally {
    loading.value = false
  }
}

watch(
  weaponId,
  () => {
    weapon.value = null
    loading.value = false
    error.value = null
    level.value = 90
    void load()
  },
  { immediate: true },
)
</script>

<template>
  <section class="weapon-detail">
    <header class="weapon-detail__header">
      <button type="button" class="weapon-detail__back" @click="goBack">
        <span class="weapon-detail__back-icon"></span>
      </button>
    </header>

    <div v-if="loading" class="weapon-detail__state">加载中…</div>

    <div v-else-if="error" class="weapon-detail__state weapon-detail__state--error">
      <p>{{ error }}</p>
      <button type="button" class="weapon-detail__retry" @click="load">重试</button>
    </div>

    <template v-else-if="weapon">
      <WeaponOverviewSection :weapon="weapon" :level="level" />

      <AttributePanel v-model:level="level" :items="attributeItems" />

      <WeaponAffixSection
        v-if="weapon.affixDesc?.length"
        :name="weapon.affixName"
        :descriptions="weapon.affixDesc"
      />

      <BreakthroughMaterialCalculator
        v-if="weapon.materials?.length"
        title="突破材料"
        :stages="breakthroughStages"
      />

      <section v-if="stories.length" class="weapon-detail__section">
        <h2 class="weapon-detail__section-title">故事</h2>
        <div class="weapon-detail__stories">
          <div
            v-for="(story, storyIndex) in stories"
            :key="storyIndex"
            class="weapon-detail__story"
          >
            <p
              v-for="(paragraph, paragraphIndex) in story"
              :key="paragraphIndex"
              v-html="formatRichText(paragraph)"
            ></p>
          </div>
        </div>
      </section>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.weapon-detail {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.weapon-detail__header {
  display: flex;
  align-items: center;
}

.weapon-detail__back {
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

.weapon-detail__back-icon {
  width: 20px;
  height: 20px;
  background-color: currentColor;
  mask: url('../assets/icon/UI_BtnIcon_Back.svg') center / contain no-repeat;
}

.weapon-detail__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.weapon-detail__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.weapon-detail__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}

.weapon-detail__section {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.weapon-detail__section-title {
  color: $color-accent;
  font-size: $font-size-lg;
}

.weapon-detail__stories {
  display: flex;
  flex-direction: column;
}

.weapon-detail__story {
  display: flex;
  min-height: 1.5em;
  flex-direction: column;
  gap: $space-2;
  padding-block: $space-2;
  color: $color-text-secondary;
  line-height: var(--line-height-base);

  & + & {
    border-top: 1px solid $color-border;
  }

  p {
    margin: 0;
  }

  p:empty {
    min-height: 1.5em;
  }
}
</style>
