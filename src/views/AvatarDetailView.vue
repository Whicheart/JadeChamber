<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { getAvatarBaseInfo, getAvatarSkills } from '../api/avatar'
import AttributePanel from '../components/AttributePanel.vue'
import MaterialCalculator from '../components/MaterialCalculator.vue'
import SkillSection from '../components/SkillSection.vue'
import type { AvatarBaseInfoResponse, AvatarSkillResponse } from '../types'
import { weaponOptions } from '../utils/filterIcons'
import { buildImageUrl } from '../utils/imageUrl'
import type { MaterialLevel } from '../utils/material'

const route = useRoute()

const avatar = ref<AvatarBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const imageBroken = ref(false)

const skills = ref<AvatarSkillResponse | null>(null)
const skillsLoading = ref(false)
const skillsError = ref<string | null>(null)
const skillsLoaded = ref(false)
const activeTab = ref<'basic' | 'skills'>('basic')

const avatarId = computed(() => {
  const raw = route.params.id
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isInteger(value) && value > 0 ? value : null
})

const imageUrl = computed(() => {
  const name = avatar.value?.gachaImageName
  return name ? buildImageUrl('UI_Gacha', name) : undefined
})

const showImage = computed(() => Boolean(imageUrl.value) && !imageBroken.value)

const weaponLabel = computed(
  () => weaponOptions.find((item) => item.value === avatar.value?.weaponType)?.label ?? '',
)

const birthdayText = computed(() => {
  const birth = avatar.value?.birth
  if (!birth?.month || !birth.day) return ''
  return `${birth.month} 月 ${birth.day} 日`
})

const releaseDateText = computed(() => avatar.value?.releaseTime?.slice(0, 10) ?? '')

/** after 优先，after 为 null/undefined 时才回退 befor。 */
function pick(value?: { after?: string; befor?: string }): string {
  return value?.after ?? value?.befor ?? ''
}

const infoItems = computed<{ label: string; value: string }[]>(() => {
  const data = avatar.value
  if (!data) return []

  const items: { label: string; value: string }[] = []

  const elementValue = pick(data.element)
  if (elementValue) {
    items.push({ label: pick(data.vision) || '神之眼', value: elementValue })
  }

  if (weaponLabel.value) items.push({ label: '武器', value: weaponLabel.value })

  if (data.affiliation?.length) {
    items.push({ label: '所属', value: data.affiliation.join('、') })
  }

  const constellationValue = pick(data.constellation)
  if (constellationValue) items.push({ label: '命之座', value: constellationValue })

  if (birthdayText.value) items.push({ label: '生日', value: birthdayText.value })

  const voices: [string, string | undefined][] = [
    ['汉语配音', data.cv?.cn],
    ['英语配音', data.cv?.en],
    ['日语配音', data.cv?.jp],
    ['韩语配音', data.cv?.kr],
  ]
  for (const [label, value] of voices) {
    if (value) items.push({ label, value })
  }

  if (releaseDateText.value) items.push({ label: '上线时间', value: releaseDateText.value })

  return items
})

const materials = computed(() => avatar.value?.materials?.[0])

const breakthroughLevels = computed<MaterialLevel[]>(() =>
  (materials.value?.levelUpMaterial ?? []).map((item) => ({
    level: item.unlockMaxLevel ?? 0,
    moraCost: item.moraCost,
    costItems: item.costItems,
  })),
)

const talentLevels = computed<MaterialLevel[]>(() =>
  (materials.value?.talentUpMaterial ?? []).map((item) => ({
    level: item.level ?? 0,
    moraCost: item.moraCost,
    costItems: item.costItems,
  })),
)

const breakthroughSections = [
  { label: '角色等级', min: 1, max: 90, from: 1, to: 90, kind: 'breakthrough' as const },
]
const talentSections = [
  { label: '普通攻击', min: 1, max: 10, from: 1, to: 10, kind: 'talent' as const },
  { label: '元素战技', min: 1, max: 10, from: 1, to: 10, kind: 'talent' as const },
  { label: '元素爆发', min: 1, max: 10, from: 1, to: 10, kind: 'talent' as const },
]

async function load() {
  const id = avatarId.value
  if (!id) {
    avatar.value = null
    error.value = '角色不存在'
    return
  }

  loading.value = true
  error.value = null
  imageBroken.value = false

  try {
    avatar.value = await getAvatarBaseInfo(id)
  } catch (err) {
    avatar.value = null
    error.value = err instanceof Error ? err.message : '加载角色详情失败'
  } finally {
    loading.value = false
  }
}

async function loadSkills() {
  const id = avatarId.value
  if (!id) return

  skillsLoading.value = true
  skillsError.value = null

  try {
    skills.value = await getAvatarSkills(id)
    skillsLoaded.value = true
  } catch (err) {
    skills.value = null
    skillsLoaded.value = false
    skillsError.value = err instanceof Error ? err.message : '加载角色技能失败'
  } finally {
    skillsLoading.value = false
  }
}

function selectSkills() {
  activeTab.value = 'skills'
  if (!skillsLoaded.value && !skillsLoading.value) void loadSkills()
}

watch(
  avatarId,
  () => {
    skills.value = null
    skillsError.value = null
    skillsLoaded.value = false
    skillsLoading.value = false
    activeTab.value = 'basic'
    void load()
  },
  { immediate: true },
)
</script>

<template>
  <section class="avatar-detail">
    <div class="avatar-detail__sticky">
      <header class="avatar-detail__header">
        <RouterLink to="/avatars" class="avatar-detail__back">
          <span class="avatar-detail__back-icon"></span>
        </RouterLink>
      </header>

      <nav v-if="avatar" class="avatar-detail__tabs">
        <button
          type="button"
          class="avatar-detail__tab"
          :class="{ 'is-active': activeTab === 'basic' }"
          @click="activeTab = 'basic'"
        >
          基本信息
        </button>
        <button
          type="button"
          class="avatar-detail__tab"
          :class="{ 'is-active': activeTab === 'skills' }"
          @click="selectSkills"
        >
          技能
        </button>
      </nav>
    </div>

    <p v-if="loading" class="avatar-detail__state">加载中…</p>

    <div v-else-if="error" class="avatar-detail__state avatar-detail__state--error">
      <p>{{ error }}</p>
      <div class="avatar-detail__actions">
        <button type="button" class="avatar-detail__retry" @click="load">重试</button>
        <RouterLink to="/avatars">返回角色列表</RouterLink>
      </div>
    </div>

    <div v-else-if="avatar" class="avatar-detail__content">
      <template v-if="activeTab === 'basic'">
        <div class="avatar-detail__body">
          <figure class="avatar-detail__figure">
            <img
              v-if="showImage"
              class="avatar-detail__image"
              :src="imageUrl"
              alt=""
              @error="imageBroken = true"
            />
            <div v-else class="avatar-detail__placeholder">{{ avatar.name }}</div>
          </figure>

          <div class="avatar-detail__info">
            <p v-if="avatar.title" class="avatar-detail__title">{{ avatar.title }}</p>
            <h1 class="avatar-detail__name">{{ avatar.name }}</h1>

            <dl class="avatar-detail__meta">
              <div v-for="item in infoItems" :key="item.label" class="avatar-detail__item">
                <dt>{{ item.label }}</dt>
                <dd>{{ item.value }}</dd>
              </div>
            </dl>

            <p v-if="avatar.desc" class="avatar-detail__desc">{{ avatar.desc }}</p>
          </div>
        </div>

        <div class="avatar-detail__details">
          <AttributePanel
            :hp="avatar.hp"
            :atk="avatar.atk"
            :def="avatar.def"
            :element-mastery="avatar.elementMastery"
            :ascension-stat-name="avatar.ascensionStatName"
            :ascension-stat-value="avatar.ascensionStatValue"
          />
          <MaterialCalculator
            v-if="materials"
            title="突破材料"
            :sections="breakthroughSections"
            :levels="breakthroughLevels"
          />
          <MaterialCalculator
            v-if="materials"
            title="技能材料"
            :sections="talentSections"
            :levels="talentLevels"
          />
        </div>
      </template>

      <SkillSection
        v-else
        :skills="skills"
        :loading="skillsLoading"
        :error="skillsError"
        @retry="loadSkills"
      />
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.avatar-detail {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  max-width: 100%;
  margin: 0 auto;
  padding-top: 112px;
}

.avatar-detail__sticky {
  position: fixed;
  top: 56px;
  left: 0;
  right: 0;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: $space-2;
  padding: $space-3 $space-4 0;
  background-color: $color-bg-base;
  border-bottom: 1px solid $color-border;
}

@include media-up('lg') {
  .avatar-detail__sticky {
    top: 0px;
    left: 240px;
    padding: $space-3 $space-6 0;
  }
}

.avatar-detail__content {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.avatar-detail__details {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.avatar-detail__tabs {
  display: flex;
  gap: $space-2;
}

.avatar-detail__tab {
  padding: $space-2 $space-4;
  color: $color-text-secondary;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;

  &:hover {
    color: $color-text-primary;
  }

  &.is-active {
    color: $color-accent;
    border-bottom-color: $color-accent;
  }
}

.avatar-detail__header {
  display: flex;
  align-items: center;
}

.avatar-detail__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: $color-text-secondary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  transition:
    color $transition-base,
    border-color $transition-base;

  &:hover {
    color: $color-accent;
    border-color: $color-accent;
  }
}

.avatar-detail__back-icon {
  width: 20px;
  height: 20px;
  background-color: currentColor;
  mask: url('../assets/icon/UI_BtnIcon_Back.svg') center / contain no-repeat;
}

.avatar-detail__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.avatar-detail__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.avatar-detail__actions {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.avatar-detail__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}

.avatar-detail__body {
  display: grid;
  gap: $space-4;
}

.avatar-detail__figure {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background-image: linear-gradient(160deg, rgba(211, 169, 92, 0.12), transparent 55%);
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.avatar-detail__image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.avatar-detail__placeholder {
  padding: $space-6;
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.avatar-detail__info {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.avatar-detail__title {
  color: $color-text-secondary;
  font-size: $font-size-lg;
}

.avatar-detail__name {
  color: $color-accent;
  font-family: $font-family-base;
  font-size: $font-size-3xl;
}

.avatar-detail__meta {
  display: grid;
  gap: $space-2;
}

.avatar-detail__item {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: $space-2;
  font-size: $font-size-sm;

  dt {
    color: $color-text-muted;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
  }
}

.avatar-detail__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

@include media-up('md') {
  .avatar-detail__body {
    grid-template-columns: minmax(240px, 50%) 1fr;
    gap: $space-6;
  }

  .avatar-detail__figure {
    aspect-ratio: auto;
  }
}
</style>
