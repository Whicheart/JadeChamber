<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getReliquaryBaseInfo, getReliquaryPropRank } from '../api/reliquary'
import ReliquaryAffixSection from '../components/ReliquaryAffixSection.vue'
import ReliquaryPartCard from '../components/ReliquaryPartCard.vue'
import ReliquaryPropRankSection from '../components/ReliquaryPropRankSection.vue'
import { useDetailBack } from '../composables/useDetailBack'
import type { RankLevel, ReliquaryBaseInfoResponse } from '../types'
import {
  formatRankLevel,
  getRelicSlotLabel,
  pairRelicAffixes,
  parseRelicSlot,
  sortRelicParts,
} from '../utils/reliquaryDetail'
import { getRelicSetIcon } from '../utils/reliquaryImage'

const route = useRoute()
const { goBack } = useDetailBack('/reliquaries')

const reliquary = ref<ReliquaryBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const iconBroken = ref(false)

const propRanks = ref<RankLevel[]>([])
const propRanksLoading = ref(false)
const propRanksError = ref<string | null>(null)
let propRanksLoaded = false

const reliquaryId = computed(() => {
  const raw = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  const parsed = Number(raw)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
})

const iconUrl = computed(() => getRelicSetIcon(reliquary.value?.setIconName))
const rankText = computed(() => formatRankLevel(reliquary.value?.maxRankLevel))
const affixes = computed(() =>
  pairRelicAffixes(reliquary.value?.setAffixNum, reliquary.value?.setAffixDesc),
)
const partItems = computed(() =>
  sortRelicParts(reliquary.value?.contains ?? []).map((part) => ({
    part,
    slotLabel: getRelicSlotLabel(parseRelicSlot(part.iconName)),
  })),
)

let requestId = 0

async function load() {
  const id = reliquaryId.value
  const currentId = ++requestId

  if (id == null) {
    reliquary.value = null
    loading.value = false
    error.value = '圣遗物不存在'
    return
  }

  loading.value = true
  error.value = null
  iconBroken.value = false

  try {
    const data = await getReliquaryBaseInfo(id)
    if (currentId !== requestId) return

    reliquary.value = data
  } catch (err) {
    if (currentId !== requestId) return

    reliquary.value = null
    error.value = err instanceof Error ? err.message : '获取圣遗物详情失败'
  } finally {
    if (currentId === requestId) loading.value = false
  }
}

/** 词条档位是全局数据，页面内只请求一次。 */
async function loadPropRanks() {
  if (propRanksLoaded) return

  propRanksLoading.value = true
  propRanksError.value = null

  try {
    propRanks.value = await getReliquaryPropRank()
    propRanksLoaded = true
  } catch (err) {
    propRanksError.value = err instanceof Error ? err.message : '获取词条档位失败'
  } finally {
    propRanksLoading.value = false
  }
}

watch(
  reliquaryId,
  () => {
    reliquary.value = null
    error.value = null
    iconBroken.value = false
    void load()
    void loadPropRanks()
  },
  { immediate: true },
)
</script>

<template>
  <section class="reliquary-detail">
    <header class="reliquary-detail__header">
      <button type="button" class="reliquary-detail__back" @click="goBack">
        <span class="reliquary-detail__back-icon"></span>
      </button>
    </header>

    <p v-if="loading" class="reliquary-detail__state">加载中…</p>

    <div v-else-if="error" class="reliquary-detail__state reliquary-detail__state--error">
      <p>{{ error }}</p>
      <button type="button" class="reliquary-detail__retry" @click="load">重试</button>
    </div>

    <template v-else-if="reliquary">
      <section class="reliquary-detail__overview">
        <figure class="reliquary-detail__figure">
          <img
            v-if="iconUrl && !iconBroken"
            class="reliquary-detail__image"
            :src="iconUrl"
            alt=""
            @error="iconBroken = true"
          />
          <span v-else class="reliquary-detail__placeholder">
            {{ reliquary.name?.slice(0, 1) ?? '?' }}
          </span>
        </figure>

        <div class="reliquary-detail__intro">
          <h1 class="reliquary-detail__name">{{ reliquary.name ?? '未知圣遗物' }}</h1>
          <p v-if="rankText" class="reliquary-detail__rank">{{ rankText }}</p>
        </div>
      </section>

      <ReliquaryAffixSection :affixes="affixes" />

      <section v-if="partItems.length" class="reliquary-detail__parts">
        <h2 class="reliquary-detail__parts-title">部件</h2>
        <div class="reliquary-detail__part-list">
          <ReliquaryPartCard
            v-for="item in partItems"
            :key="item.part.id ?? item.part.name"
            :part="item.part"
            :slot-label="item.slotLabel"
          />
        </div>
      </section>

      <p v-else class="reliquary-detail__state">暂无部件信息</p>

      <p v-if="propRanksLoading" class="reliquary-detail__state">词条档位加载中…</p>

      <div
        v-else-if="propRanksError"
        class="reliquary-detail__state reliquary-detail__state--error"
      >
        <p>{{ propRanksError }}</p>
        <button type="button" class="reliquary-detail__retry" @click="loadPropRanks">重试</button>
      </div>

      <ReliquaryPropRankSection
        v-else
        :rank-levels="propRanks"
        :default-rank="reliquary.maxRankLevel"
      />
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.reliquary-detail {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  margin: 0 auto;
}

.reliquary-detail__header {
  display: flex;
  align-items: center;
}

.reliquary-detail__back {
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

.reliquary-detail__back-icon {
  width: 20px;
  height: 20px;
  background-color: currentColor;
  mask: url('../assets/icon/UI_BtnIcon_Back.svg') center / contain no-repeat;
}

.reliquary-detail__overview {
  display: flex;
  align-items: center;
  gap: $space-4;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.reliquary-detail__figure {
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

.reliquary-detail__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.reliquary-detail__placeholder {
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.reliquary-detail__intro {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
}

.reliquary-detail__name {
  color: $color-accent;
  font-size: $font-size-2xl;
}

.reliquary-detail__rank {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.reliquary-detail__parts {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.reliquary-detail__parts-title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.reliquary-detail__part-list {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.reliquary-detail__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.reliquary-detail__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.reliquary-detail__retry {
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

@include media-up('md') {
  .reliquary-detail__figure {
    width: 120px;
    height: 120px;
  }
}
</style>
