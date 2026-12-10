<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import {
  getAvatarBaseInfo,
  getAvatarConstellations,
  getAvatarSkills,
  getAvatarStories,
  getAvatarVoices,
} from '../api/avatar'
import AttributePanel from '../components/AttributePanel.vue'
import BreakthroughMaterialCalculator from '../components/BreakthroughMaterialCalculator.vue'
import ConstellationSection from '../components/ConstellationSection.vue'
import TalentMaterialCalculator from '../components/TalentMaterialCalculator.vue'
import SkillSection from '../components/SkillSection.vue'
import StorySection from '../components/StorySection.vue'
import VoiceSection from '../components/VoiceSection.vue'
import { useDetailBack } from '../composables/useDetailBack'
import type {
  AttributeItem,
  AvatarBaseInfoResponse,
  AvatarSkillResponse,
  Battle,
  Constellation,
  Daily,
  Story,
} from '../types'
import { formatAscensionValue, formatAttributeValue } from '../utils/attributeFormat'
import { buildBreakthroughStages } from '../utils/material'
import { weaponOptions } from '../utils/filterOptions'
import { buildImageUrl } from '../utils/imageUrl'
import type { MaterialLevel } from '../utils/material'

const route = useRoute()
const { goBack } = useDetailBack('/avatars')

const avatar = ref<AvatarBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const imageBroken = ref(false)

const skills = ref<AvatarSkillResponse | null>(null)
const skillsLoading = ref(false)
const skillsError = ref<string | null>(null)
const skillsLoaded = ref(false)

const constellations = ref<Constellation[]>([])
const constellationsLoading = ref(false)
const constellationsError = ref<string | null>(null)
const constellationsLoaded = ref(false)

const stories = ref<Story[]>([])
const storiesLoading = ref(false)
const storiesError = ref<string | null>(null)
const storiesLoaded = ref(false)

const voices = ref<{ dailies: Daily[]; battles: Battle[] } | null>(null)
const voicesLoading = ref(false)
const voicesError = ref<string | null>(null)
const voicesLoaded = ref(false)

const activeTab = ref<'basic' | 'skills' | 'constellations' | 'stories' | 'voices'>('basic')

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

const attributeLevel = ref(90)

const attributeItems = computed<AttributeItem[]>(() => {
  const data = avatar.value
  if (!data) return []

  const index = attributeLevel.value - 1
  const baseItems = [
    { label: '生命值', value: data.hp?.[index] },
    { label: '攻击力', value: data.atk?.[index] },
    { label: '防御力', value: data.def?.[index] },
  ].map((item) => ({
    label: item.label,
    value: item.value == null ? '—' : formatAttributeValue(item.value),
  }))

  const items: AttributeItem[] = baseItems

  if (data.elementMastery != null) {
    const masteryText = formatAttributeValue(data.elementMastery)
    if (masteryText) items.push({ label: '元素精通', value: masteryText })
  }

  const ascensionValue = data.ascensionStatValue?.[index]
  if (data.ascensionStatName && ascensionValue != null) {
    const ascensionText = formatAscensionValue(data.ascensionStatName, ascensionValue)
    if (ascensionText) items.push({ label: data.ascensionStatName, value: ascensionText })
  }

  return items
})

const materials = computed(() => avatar.value?.materials?.[0])

const breakthroughStages = computed(() =>
  buildBreakthroughStages(materials.value?.levelUpMaterial ?? []),
)

const talentLevels = computed<MaterialLevel[]>(() =>
  (materials.value?.talentUpMaterial ?? []).map((item) => ({
    level: item.level ?? 0,
    moraCost: item.moraCost,
    costItems: item.costItems,
  })),
)

const talentSections = [
  { label: '普通攻击', min: 1, max: 10, from: 1, to: 10 },
  { label: '元素战技', min: 1, max: 10, from: 1, to: 10 },
  { label: '元素爆发', min: 1, max: 10, from: 1, to: 10 },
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

async function loadConstellations() {
  const id = avatarId.value
  if (!id) return

  constellationsLoading.value = true
  constellationsError.value = null

  try {
    constellations.value = await getAvatarConstellations(id)
    constellationsLoaded.value = true
  } catch (err) {
    constellations.value = []
    constellationsLoaded.value = false
    constellationsError.value = err instanceof Error ? err.message : '加载角色命之座失败'
  } finally {
    constellationsLoading.value = false
  }
}

function selectConstellations() {
  activeTab.value = 'constellations'
  if (!constellationsLoaded.value && !constellationsLoading.value) void loadConstellations()
}

async function loadStories() {
  const id = avatarId.value
  if (!id) return

  storiesLoading.value = true
  storiesError.value = null

  try {
    stories.value = await getAvatarStories(id)
    storiesLoaded.value = true
  } catch (err) {
    stories.value = []
    storiesLoaded.value = false
    storiesError.value = err instanceof Error ? err.message : '加载角色故事失败'
  } finally {
    storiesLoading.value = false
  }
}

function selectStories() {
  activeTab.value = 'stories'
  if (!storiesLoaded.value && !storiesLoading.value) void loadStories()
}

async function loadVoices() {
  const id = avatarId.value
  if (!id) return

  voicesLoading.value = true
  voicesError.value = null

  try {
    voices.value = await getAvatarVoices(id)
    voicesLoaded.value = true
  } catch (err) {
    voices.value = null
    voicesLoaded.value = false
    voicesError.value = err instanceof Error ? err.message : '加载角色语音失败'
  } finally {
    voicesLoading.value = false
  }
}

function selectVoices() {
  activeTab.value = 'voices'
  if (!voicesLoaded.value && !voicesLoading.value) void loadVoices()
}

const tabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'skills', label: '技能' },
  { key: 'constellations', label: '命之座' },
  { key: 'stories', label: '故事' },
  { key: 'voices', label: '语音' },
] as const

function selectTab(key: (typeof tabs)[number]['key']) {
  if (activeTab.value === 'basic' && key !== 'basic') {
    attributeLevel.value = 90
  }

  if (key === 'skills') {
    selectSkills()
    return
  }

  if (key === 'constellations') {
    selectConstellations()
    return
  }

  if (key === 'stories') {
    selectStories()
    return
  }

  if (key === 'voices') {
    selectVoices()
    return
  }

  activeTab.value = key
}

watch(
  avatarId,
  () => {
    skills.value = null
    skillsError.value = null
    skillsLoaded.value = false
    skillsLoading.value = false
    constellations.value = []
    constellationsError.value = null
    constellationsLoaded.value = false
    constellationsLoading.value = false
    stories.value = []
    storiesError.value = null
    storiesLoaded.value = false
    storiesLoading.value = false
    voices.value = null
    voicesError.value = null
    voicesLoaded.value = false
    voicesLoading.value = false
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
        <button type="button" class="avatar-detail__back" @click="goBack">
          <span class="avatar-detail__back-icon"></span>
        </button>
      </header>

      <nav v-if="avatar" class="avatar-detail__tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="avatar-detail__tab"
          :class="{ 'is-active': activeTab === tab.key }"
          @click="selectTab(tab.key)"
        >
          {{ tab.label }}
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
          <AttributePanel v-model:level="attributeLevel" :items="attributeItems" />
          <BreakthroughMaterialCalculator
            v-if="materials"
            title="突破材料"
            :stages="breakthroughStages"
          />
          <TalentMaterialCalculator
            v-if="materials"
            title="技能材料"
            :sections="talentSections"
            :levels="talentLevels"
          />
        </div>
      </template>

      <SkillSection
        v-else-if="activeTab === 'skills'"
        :skills="skills"
        :loading="skillsLoading"
        :error="skillsError"
        @retry="loadSkills"
      />

      <ConstellationSection
        v-else-if="activeTab === 'constellations'"
        :constellations="constellations"
        :loading="constellationsLoading"
        :error="constellationsError"
        @retry="loadConstellations"
      />

      <StorySection
        v-else-if="activeTab === 'stories'"
        :stories="stories"
        :loading="storiesLoading"
        :error="storiesError"
        @retry="loadStories"
      />

      <VoiceSection
        v-else-if="activeTab === 'voices'"
        :dailies="voices?.dailies ?? []"
        :battles="voices?.battles ?? []"
        :loading="voicesLoading"
        :error="voicesError"
        @retry="loadVoices"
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
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.avatar-detail__tab {
  flex-shrink: 0;
  padding: $space-2 $space-4;
  color: $color-text-secondary;
  white-space: nowrap;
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
  cursor: pointer;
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
