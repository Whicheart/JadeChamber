<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getCharacterPanel } from '../../api/character'
import ArtifactCard from '../../components/ArtifactCard.vue'
import StatList from '../../components/StatList.vue'
import { useDetailBack } from '../../composables/useDetailBack'
import { useAccountStore } from '../../stores/account'
import type { CharacterPanelResponse } from '../../types'
import { getCharacterIcon, getPanelWeaponIcon } from '../../utils/accountImage'
import { formatStatValue } from '../../utils/accountFormat'

const route = useRoute()
const store = useAccountStore()
const { goBack } = useDetailBack('/account/characters')

const panel = ref<CharacterPanelResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const iconBroken = ref(false)
const weaponIconBroken = ref(false)

const avatarId = computed(() => {
  const raw = route.params.avatarId
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isInteger(value) && value > 0 ? value : null
})

const iconUrl = computed(() => getCharacterIcon(panel.value?.icon))
const weaponIconUrl = computed(() => getPanelWeaponIcon(panel.value?.weapon?.icon))

async function load() {
  const bindingId = store.primaryBinding?.id

  if (!bindingId || !avatarId.value) {
    error.value = '角色参数无效'
    return
  }

  loading.value = true
  error.value = null

  try {
    panel.value = await getCharacterPanel(bindingId, avatarId.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '获取角色面板失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => void load())

watch(avatarId, () => void load())
</script>

<template>
  <section class="character-panel">
    <header class="character-panel__header">
      <button type="button" class="character-panel__back" @click="goBack">
        <span class="character-panel__back-icon"></span>
      </button>
    </header>

    <p v-if="loading" class="character-panel__state">加载中…</p>

    <p v-else-if="error" class="character-panel__state character-panel__state--error">
      {{ error }}
    </p>

    <template v-else-if="panel">
      <div class="character-panel__hero">
        <span class="character-panel__media">
          <img
            v-if="iconUrl && !iconBroken"
            class="character-panel__image"
            :src="iconUrl"
            alt=""
            @error="iconBroken = true"
          />
          <span v-else class="character-panel__placeholder">{{
            panel.name?.slice(0, 1) ?? '?'
          }}</span>
        </span>

        <div class="character-panel__summary">
          <h2 class="character-panel__name">{{ panel.name ?? '未知角色' }}</h2>
          <p class="character-panel__meta">
            UID {{ panel.uid ?? '—' }} · 等级 {{ panel.level ?? '—' }} · 命座
            {{ panel.constellation ?? 0 }}
          </p>
          <ul class="character-panel__talents">
            <li
              v-for="(talent, index) in panel.talents ?? []"
              :key="`${talent.name}-${index}`"
              class="character-panel__talent"
            >
              <span>{{ talent.name ?? '天赋' }}</span>
              <span>Lv.{{ talent.level ?? '—' }}</span>
            </li>
          </ul>
        </div>
      </div>

      <section class="character-panel__section">
        <h3 class="character-panel__section-title">面板属性</h3>
        <StatList :stats="panel.stats ?? []" />
      </section>

      <section v-if="panel.weapon" class="character-panel__section">
        <h3 class="character-panel__section-title">武器</h3>

        <div class="character-panel__weapon">
          <span class="character-panel__weapon-media">
            <img
              v-if="weaponIconUrl && !weaponIconBroken"
              class="character-panel__weapon-image"
              :src="weaponIconUrl"
              alt=""
              @error="weaponIconBroken = true"
            />
            <span v-else class="character-panel__placeholder">
              {{ panel.weapon.name?.slice(0, 1) ?? '?' }}
            </span>
          </span>

          <div class="character-panel__weapon-body">
            <p class="character-panel__weapon-name">{{ panel.weapon.name ?? '未知武器' }}</p>
            <p class="character-panel__weapon-meta">
              精炼 {{ panel.weapon.refinement ?? '—' }} · 等级 {{ panel.weapon.level ?? '—' }} ·
              稀有度 {{ panel.weapon.rarity ?? '—' }}
            </p>
            <p class="character-panel__weapon-stat">
              {{ panel.weapon.mainStat?.label ?? '主属性' }}：{{
                formatStatValue(panel.weapon.mainStat)
              }}
            </p>
            <p class="character-panel__weapon-stat">
              {{ panel.weapon.subStat?.label ?? '副属性' }}：{{
                formatStatValue(panel.weapon.subStat)
              }}
            </p>
            <p v-if="panel.weapon.passive" class="character-panel__weapon-passive">
              {{ panel.weapon.passive }}
            </p>
          </div>
        </div>
      </section>

      <section v-if="panel.artifacts?.length" class="character-panel__section">
        <h3 class="character-panel__section-title">圣遗物</h3>

        <div class="character-panel__artifacts">
          <ArtifactCard
            v-for="(artifact, index) in panel.artifacts"
            :key="`${artifact.slot}-${index}`"
            :artifact="artifact"
          />
        </div>
      </section>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.character-panel {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.character-panel__header {
  display: flex;
  align-items: center;
}

.character-panel__back {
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

.character-panel__back-icon {
  width: 20px;
  height: 20px;
  background-color: currentColor;
  mask: url('../../assets/icon/UI_BtnIcon_Back.svg') center / contain no-repeat;
}

.character-panel__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.character-panel__state--error {
  color: $color-danger;
}

.character-panel__hero {
  display: flex;
  align-items: center;
  gap: $space-4;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.character-panel__media {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.character-panel__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.character-panel__placeholder {
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.character-panel__summary {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
}

.character-panel__name {
  color: $color-text-primary;
  font-size: $font-size-xl;
}

.character-panel__meta {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.character-panel__talents {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
  margin: 0;
  padding: 0;
  list-style: none;
}

.character-panel__talent {
  display: flex;
  gap: $space-2;
  padding: $space-1 $space-3;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-full;
}

.character-panel__section {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.character-panel__section-title {
  color: $color-text-primary;
  font-size: $font-size-base;
}

.character-panel__weapon {
  display: flex;
  gap: $space-3;
}

.character-panel__weapon-media {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-sm;
}

.character-panel__weapon-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.character-panel__weapon-body {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;
}

.character-panel__weapon-name {
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.character-panel__weapon-meta,
.character-panel__weapon-stat {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.character-panel__weapon-passive {
  margin-top: $space-1;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  line-height: var(--line-height-base);
}

.character-panel__artifacts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: $space-3;
}
</style>
