<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

import type { CombatSkillData, AvatarSkillResponse } from '../types'
import { getSkillIcon } from '../utils/skillImage'
import { formatRichText, renderParamDesc, type ParamDescLine } from '../utils/richText'

interface SkillItem {
  id?: number
  name?: string
  desc?: string
  extraDesc?: string
  descExtra?: string
  loreDesc?: string
  iconName?: string
  combatSkillDataList?: CombatSkillData[]
}

interface SkillGroup {
  title: string
  skills: SkillItem[]
}

const DEFAULT_LEVEL = 10

const props = defineProps<{
  skills: AvatarSkillResponse | null
  loading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  retry: []
}>()

const levels = reactive<Record<number, number>>({})
const brokenIcons = reactive<Record<number, boolean>>({})

const groups = computed<SkillGroup[]>(() => [
  { title: '战斗天赋', skills: props.skills?.combatSkills ?? [] },
  {
    title: '固有天赋',
    skills: [...(props.skills?.passiveSkills ?? []), ...(props.skills?.specialProudSkills ?? [])],
  },
])

watch(
  () => props.skills,
  (skills) => {
    if (!skills) return

    const all = [...(skills.combatSkills ?? []), ...(skills.specialProudSkills ?? [])]
    for (const skill of all) {
      if (skill.id === undefined) continue

      const count = skill.combatSkillDataList?.length ?? 0
      if (count > 1 && levels[skill.id] === undefined) {
        levels[skill.id] = Math.min(DEFAULT_LEVEL, count)
      }
    }
  },
  { immediate: true },
)

function levelCount(skill: SkillItem): number {
  return skill.combatSkillDataList?.length ?? 0
}

function hasLevels(skill: SkillItem): boolean {
  return levelCount(skill) > 1
}

function currentLevel(skill: SkillItem): number {
  const count = levelCount(skill)
  const stored = skill.id === undefined ? undefined : levels[skill.id]

  return Math.min(stored ?? DEFAULT_LEVEL, count)
}

function currentData(skill: SkillItem): CombatSkillData | undefined {
  const list = skill.combatSkillDataList
  if (!list?.length) return undefined

  return list[currentLevel(skill) - 1]
}

function paramLines(skill: SkillItem): ParamDescLine[] {
  const data = currentData(skill)
  if (!data) return []

  return (data.paramDescList ?? []).map((template) =>
    renderParamDesc(template, data.paramList ?? []),
  )
}

function iconUrl(skill: SkillItem): string | undefined {
  return skill.iconName
}

function isIconBroken(skill: SkillItem): boolean {
  return skill.id !== undefined && brokenIcons[skill.id] === true
}

function markIconBroken(skill: SkillItem): void {
  if (skill.id !== undefined) brokenIcons[skill.id] = true
}

const switchStates = reactive<Record<string, boolean>>({})

function skillKey(skill: SkillItem): string {
  return String(skill.id ?? skill.name ?? '')
}

function hasDescSwitch(skill: SkillItem): boolean {
  return Boolean(skill.desc && skill.descExtra)
}

/** 默认展示强化后的 descExtra。 */
function isAfter(skill: SkillItem): boolean {
  return switchStates[skillKey(skill)] ?? true
}

function toggleDesc(skill: SkillItem): void {
  const key = skillKey(skill)
  switchStates[key] = !isAfter(skill)
}

/** 当前状态字段与 extraDesc 拼接后整体按富文本处理。 */
function skillText(skill: SkillItem): string {
  const body = isAfter(skill) ? (skill.descExtra ?? skill.desc) : (skill.desc ?? skill.descExtra)
  return [body, skill.extraDesc].filter(Boolean).join('')
}
</script>

<template>
  <section class="skill-section">
    <p v-if="loading" class="skill-section__state">加载中…</p>

    <div v-else-if="error" class="skill-section__state skill-section__state--error">
      <p>{{ error }}</p>
      <button type="button" class="skill-section__retry" @click="emit('retry')">重试</button>
    </div>

    <template v-else-if="skills">
      <section v-for="group in groups" :key="group.title" class="skill-section__group">
        <template v-if="group.skills.length">
          <h2 class="skill-section__heading">{{ group.title }}</h2>

          <div class="skill-section__list">
            <article
              v-for="skill in group.skills"
              :key="skill.id ?? skill.name"
              class="skill-section__card"
            >
              <div class="skill-section__head">
                <div class="skill-section__head-main">
                  <img
                    v-if="iconUrl(skill) && !isIconBroken(skill)"
                    class="skill-section__icon"
                    :src="getSkillIcon(iconUrl(skill))"
                    alt=""
                    @error="markIconBroken(skill)"
                  />
                  <span v-else class="skill-section__icon skill-section__icon--placeholder">
                    {{ skill.name?.slice(0, 1) ?? '?' }}
                  </span>
                  <h3 class="skill-section__name">{{ skill.name }}</h3>
                </div>

                <div v-if="hasDescSwitch(skill)" class="skill-section__switch">
                  <button
                    type="button"
                    class="skill-section__switch-button"
                    :class="{ 'is-on': isAfter(skill) }"
                    @click="toggleDesc(skill)"
                  >
                    <span class="skill-section__switch-thumb"></span>
                  </button>
                  <span class="skill-section__switch-label">
                    {{ isAfter(skill) ? '强化后' : '强化前' }}
                  </span>
                </div>
              </div>

              <div class="skill-section__desc" v-html="formatRichText(skillText(skill))"></div>

              <p
                v-if="skill.loreDesc"
                class="skill-section__lore"
                v-html="formatRichText(skill.loreDesc)"
              ></p>

              <template v-if="hasLevels(skill)">
                <label class="skill-section__level">
                  <span class="skill-section__level-text">等级 {{ currentLevel(skill) }}</span>
                  <input
                    v-model.number="levels[skill.id ?? 0]"
                    class="skill-section__range"
                    type="range"
                    min="1"
                    :max="levelCount(skill)"
                    step="1"
                  />
                </label>

                <ul v-if="paramLines(skill).length" class="skill-section__params">
                  <li v-for="line in paramLines(skill)" :key="`${line.label}-${line.value}`">
                    <span class="skill-section__param-label">{{ line.label }}</span>
                    <span class="skill-section__param-value">{{ line.value }}</span>
                  </li>
                </ul>
              </template>
            </article>
          </div>
        </template>
      </section>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.skill-section {
  display: flex;
  flex-direction: column;
  gap: $space-5;
}

.skill-section__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.skill-section__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.skill-section__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}

.skill-section__group {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.skill-section__heading {
  color: $color-text-primary;
  font-size: $font-size-xl;
}

.skill-section__list {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.skill-section__card {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.skill-section__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-3;
}

.skill-section__head-main {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.skill-section__icon {
  width: 48px;
  height: 48px;
  object-fit: cover;
  background-color: $color-bg-base;
  border-radius: $radius-md;
}

.skill-section__icon--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $color-text-muted;
  font-size: $font-size-lg;
}

.skill-section__name {
  color: $color-accent;
  font-size: $font-size-lg;
}

.skill-section__desc,
.skill-section__lore {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.skill-section__lore {
  color: $color-text-muted;
  font-size: $font-size-sm;
}

.skill-section__level {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  color: $color-text-muted;
  font-size: $font-size-sm;
}

.skill-section__range {
  width: 100%;
  accent-color: $color-accent;
}

.skill-section__params {
  display: flex;
  flex-direction: column;
  gap: $space-1;
}

.skill-section__params li {
  display: grid;
  grid-template-columns: minmax(120px, 40%) 1fr;
  gap: $space-2;
  font-size: $font-size-sm;
}

.skill-section__param-label {
  color: $color-text-muted;
}

.skill-section__param-value {
  color: $color-text-primary;
}

.skill-section :deep(.skill-text__link) {
  text-decoration: underline dotted;
  text-underline-offset: 0.25em;
  cursor: pointer;
}

.skill-section :deep(.skill-text__link:hover) {
  text-decoration-style: solid;
}

.skill-section__switch {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: $space-1;
}

.skill-section__switch-button {
  position: relative;
  width: 40px;
  height: 22px;
  padding: 0;
  background-color: $color-bg-overlay;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;
  transition: background-color $transition-base;

  &.is-on {
    background-color: $color-accent;
    border-color: $color-accent;
  }
}

.skill-section__switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: $color-text-primary;
  border-radius: $radius-full;
  transition: transform $transition-base;
}

.skill-section__switch-button.is-on .skill-section__switch-thumb {
  transform: translateX(18px);
}

.skill-section__switch-label {
  color: $color-text-muted;
  font-size: $font-size-xs;
}
</style>
