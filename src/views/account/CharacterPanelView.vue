<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getCharacterPanel } from '../../api/character'
import ArtifactCard from '../../components/ArtifactCard.vue'
import StatList from '../../components/StatList.vue'
import { useDetailBack } from '../../composables/useDetailBack'
import { isUnboundUidError, useAccountStore } from '../../stores/account'
import type { CharacterPanelResponse } from '../../types'
import { formatPanelAttribute, formatPanelStat } from '../../utils/accountFormat'
import { getCharacterIcon, getPanelWeaponIcon } from '../../utils/accountImage'
import { formatRichText } from '../../utils/richText'
import { getSkillIcon } from '../../utils/skillImage'

const route = useRoute()
const store = useAccountStore()
const { goBack } = useDetailBack('/account/characters')

const panel = ref<CharacterPanelResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const brokenIcons = ref<Record<string, boolean>>({})

let requestSeq = 0

const avatarId = computed(() => {
  const raw = route.params.avatarId
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isInteger(value) && value > 0 ? value : null
})

const attributeItems = computed(() =>
  (panel.value?.attributes ?? []).map((attribute) => ({
    label: attribute.name || '未知属性',
    value: formatPanelAttribute(attribute),
  })),
)

const weaponStatItems = computed(() =>
  (panel.value?.weapon?.stats ?? []).map((stat) => ({
    label: stat.name || '未知属性',
    value: formatPanelStat(stat),
  })),
)

const weaponStars = computed(() => {
  const rankLevel = panel.value?.weapon?.rankLevel
  if (typeof rankLevel !== 'number' || !Number.isFinite(rankLevel)) return ''

  const count = Math.min(Math.max(Math.trunc(rankLevel), 0), 5)
  return count > 0 ? '★'.repeat(count) : ''
})

function isIconBroken(key: string): boolean {
  return brokenIcons.value[key] === true
}

function markIconBroken(key: string): void {
  brokenIcons.value = { ...brokenIcons.value, [key]: true }
}

function richText(value: string | null | undefined, fallback: string): string {
  return value ? formatRichText(value) : fallback
}

async function load() {
  const token = store.token
  const uid = store.currentUid
  const seq = ++requestSeq

  if (!token || uid === null) {
    panel.value = null
    loading.value = false
    error.value = null
    return
  }

  if (!avatarId.value) {
    panel.value = null
    loading.value = false
    error.value = '角色参数无效'
    return
  }

  loading.value = true
  error.value = null

  try {
    const result = await getCharacterPanel(token, uid, avatarId.value)
    if (seq !== requestSeq) return

    panel.value = result
    brokenIcons.value = {}
  } catch (err) {
    if (seq !== requestSeq) return

    panel.value = null
    error.value = err instanceof Error ? err.message : '获取角色面板失败'

    if (isUnboundUidError(err)) {
      try {
        await store.syncAccountSummary()
      } catch (syncErr) {
        error.value = syncErr instanceof Error ? syncErr.message : '刷新账号信息失败'
      }
    }
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

watch(
  () => store.dataKey,
  () => void load(),
  { immediate: true },
)
</script>

<template>
  <section class="character-panel">
    <header class="character-panel__header">
      <button type="button" class="character-panel__back" @click="goBack">
        <span class="character-panel__back-icon"></span>
      </button>
    </header>

    <p v-if="store.currentUid === null" class="character-panel__state">
      当前账号还没有可查看的 UID，请先绑定 UID。
    </p>

    <p v-else-if="loading" class="character-panel__state">加载中…</p>

    <p v-else-if="error" class="character-panel__state character-panel__state--error">
      {{ error }}
    </p>

    <template v-else-if="panel">
      <div class="character-panel__hero">
        <span class="character-panel__media">
          <img
            v-if="getCharacterIcon(panel.iconName) && !isIconBroken('character')"
            class="character-panel__image"
            :src="getCharacterIcon(panel.iconName)"
            alt=""
            @error="markIconBroken('character')"
          />
          <span v-else class="character-panel__placeholder">{{
            panel.name?.slice(0, 1) ?? '角'
          }}</span>
        </span>

        <div class="character-panel__summary">
          <h2 class="character-panel__name">{{ panel.name ?? '未知角色' }}</h2>
          <p class="character-panel__meta">
            {{ store.currentUid ?? '—' }} · {{ panel.level ?? '未提供' }}级 ·
            {{ panel.constellationCount }}命 · {{ panel.friendshipLevel ?? '未提供' }}级好感
          </p>
        </div>
      </div>

      <section class="character-panel__section">
        <h3 class="character-panel__section-title">面板属性</h3>
        <StatList :items="attributeItems" />
      </section>

      <section class="character-panel__section">
        <h3 class="character-panel__section-title">战斗天赋</h3>
        <p v-if="!panel.combatTalents.length" class="character-panel__empty">暂无战斗天赋数据</p>
        <ul v-else class="character-panel__talents">
          <li
            v-for="talent in panel.combatTalents"
            :key="talent.skillId"
            class="character-panel__talent"
          >
            <span class="character-panel__icon">
              <img
                v-if="
                  getSkillIcon(talent.iconName ?? undefined) &&
                  !isIconBroken(`combat-${talent.skillId}`)
                "
                class="character-panel__icon-image"
                :src="getSkillIcon(talent.iconName ?? undefined)"
                alt=""
                loading="lazy"
                @error="markIconBroken(`combat-${talent.skillId}`)"
              />
              <span v-else class="character-panel__icon-placeholder">天</span>
            </span>
            <span class="character-panel__talent-name">{{ talent.name ?? '未知天赋' }}</span>
            <span class="character-panel__talent-level">Lv.{{ talent.level }}</span>
          </li>
        </ul>
      </section>

      <section class="character-panel__section">
        <h3 class="character-panel__section-title">命座</h3>
        <p v-if="!panel.constellations.length" class="character-panel__empty">暂无已解锁命座</p>
        <ul v-else class="character-panel__constellations">
          <li
            v-for="constellation in panel.constellations"
            :key="constellation.talentId"
            class="character-panel__constellation"
          >
            <div class="character-panel__passive-header">
              <span class="character-panel__icon">
                <img
                  v-if="
                    getSkillIcon(constellation.iconName ?? undefined) &&
                    !isIconBroken(`constellation-${constellation.talentId}`)
                  "
                  class="character-panel__icon-image"
                  :src="getSkillIcon(constellation.iconName ?? undefined)"
                  alt=""
                  loading="lazy"
                  @error="markIconBroken(`constellation-${constellation.talentId}`)"
                />
                <span v-else class="character-panel__icon-placeholder">命</span>
              </span>
              <span class="character-panel__talent-name">
                {{ constellation.name ?? '未知命座' }}
              </span>
            </div>
            <p
              class="character-panel__desc"
              v-html="richText(constellation.desc, '未提供描述')"
            ></p>
            <p
              v-if="constellation.descExtra"
              class="character-panel__desc"
              v-html="richText(constellation.descExtra, '')"
            ></p>
          </li>
        </ul>
      </section>

      <section v-if="panel.weapon" class="character-panel__section">
        <h3 class="character-panel__section-title">武器</h3>

        <div class="character-panel__weapon">
          <span class="character-panel__weapon-media">
            <img
              v-if="getPanelWeaponIcon(panel.weapon.iconName) && !isIconBroken('weapon')"
              class="character-panel__weapon-image"
              :src="getPanelWeaponIcon(panel.weapon.iconName)"
              alt=""
              @error="markIconBroken('weapon')"
            />
            <span v-else class="character-panel__placeholder">
              {{ panel.weapon.name?.slice(0, 1) ?? '武' }}
            </span>
          </span>

          <div class="character-panel__weapon-body">
            <p class="character-panel__weapon-name">
              {{ panel.weapon.name ?? '未知武器' }}
            </p>
            <p class="character-panel__weapon-meta">
              <template v-if="weaponStars">{{ weaponStars }} · </template>
              {{ panel.weapon.level }}级 · 精炼{{ panel.weapon.refinement ?? '未提供' }}
            </p>
            <StatList :items="weaponStatItems" />
          </div>
        </div>
      </section>
      <p v-else class="character-panel__state">该角色没有武器数据。</p>

      <section class="character-panel__section">
        <h3 class="character-panel__section-title">圣遗物</h3>
        <p v-if="!panel.artifacts.length" class="character-panel__empty">暂无圣遗物数据</p>
        <div v-else class="character-panel__artifacts">
          <ArtifactCard
            v-for="(artifact, index) in panel.artifacts"
            :key="`${artifact.setId}-${artifact.equipType}-${index}`"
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

.character-panel__empty {
  color: $color-text-muted;
  font-size: $font-size-sm;
}

.character-panel__talents,
.character-panel__passives,
.character-panel__constellations {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  margin: 0;
  padding: 0;
  list-style: none;
}

.character-panel__talent {
  display: flex;
  align-items: center;
  gap: $space-2;
}

.character-panel__passive,
.character-panel__constellation {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  padding-bottom: $space-3;
  border-bottom: 1px solid $color-border;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }
}

.character-panel__passive-header {
  display: flex;
  align-items: center;
  gap: $space-2;
}

.character-panel__icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-full;
}

.character-panel__icon-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.character-panel__icon-placeholder {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.character-panel__talent-name {
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.character-panel__talent-level {
  margin-left: auto;
  color: $color-text-secondary;
  font-size: $font-size-xs;
}

.character-panel__desc {
  margin: 0;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  line-height: var(--line-height-base);
  overflow-wrap: anywhere;
}

.character-panel :deep(.skill-text__link) {
  color: $color-accent;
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
  flex: 1;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
}

.character-panel__weapon-name {
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.character-panel__weapon-meta {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.character-panel__artifacts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: $space-3;
}
</style>
