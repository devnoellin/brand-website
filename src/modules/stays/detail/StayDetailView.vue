<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-vue-next'
import { STAYS_CATALOG } from '@/core/data/staysCatalog'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useStaysDetailAction } from './useStaysDetailAction'
import { useStaysDetailStore } from './useStaysDetailStore'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const experienceStore = useExperienceStore()
const staysDetailStore = useStaysDetailStore()
const staysDetailAction = useStaysDetailAction()

staysDetailAction.bindRouteSlugSync(route)
</script>

<template>
  <div data-header-theme="light" class="min-h-screen bg-sand pb-28 pt-28 text-ink md:pt-36">
    <div class="mx-auto max-w-[1360px] px-6 md:px-12">
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-ink/25 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory"
          @click="experienceStore.navigateWithCurtain(router, '/stays')"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>{{ t('nav.stays') }}</span>
        </button>

        <span class="font-mono text-xs uppercase tracking-[0.22em] tabular-nums text-inkMuted">
          {{ staysDetailStore.activeSuite.code }} / 0{{ STAYS_CATALOG.length }}
        </span>
      </div>

      <header class="mt-10 grid gap-8 border-b border-ink/15 pb-12 lg:grid-cols-12 lg:items-end">
        <div class="lg:col-span-8">
          <p class="font-mono text-xs uppercase tracking-[0.24em] text-moss">
            {{ t(staysDetailStore.activeSuite.subtitleKey) }}
          </p>
          <h1 class="mt-3 font-serif text-4xl leading-tight text-ink md:text-7xl">
            {{ t(staysDetailStore.activeSuite.titleKey) }}
          </h1>
        </div>
        <div class="lg:col-span-4 lg:text-right">
          <p class="text-xs uppercase tracking-[0.2em] text-inkMuted">{{ t('stays.rateLabel') }}</p>
          <p class="mt-1 font-mono text-2xl tabular-nums text-ink">{{ staysDetailStore.activeSuite.ratePerNightTwd }}</p>
          <button
            type="button"
            class="mt-4 inline-flex items-center gap-2 rounded-full bg-obsidian px-6 py-3 text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-umber"
            @click="staysDetailAction.inquireStay(t(staysDetailStore.activeSuite.titleKey))"
          >
            <span>{{ t('stays.inquireStay') }}</span>
            <ArrowUpRight class="h-4 w-4" />
          </button>
        </div>
      </header>

      <!-- 主視覺與縮圖切換 -->
      <div class="mt-10 space-y-4">
        <div class="aspect-[16/9] overflow-hidden bg-charcoal">
          <img
            :src="staysDetailStore.activeGalleryImage"
            :alt="t(staysDetailStore.activeSuite.titleKey)"
            fetchpriority="high"
            decoding="async"
            class="h-full w-full object-cover"
          />
        </div>

        <div class="grid grid-cols-3 gap-4">
          <button
            v-for="(img, idx) in staysDetailStore.activeSuite.galleryImages"
            :key="img"
            type="button"
            :class="[
              'aspect-[16/10] overflow-hidden border transition-all',
              staysDetailStore.selectedImageIndex === idx
                ? 'border-ink opacity-100'
                : 'border-transparent opacity-65 hover:opacity-100',
            ]"
            @click="staysDetailAction.selectImageIndex(idx)"
          >
            <img
              :src="img"
              :alt="`${t(staysDetailStore.activeSuite.titleKey)} ${idx + 1}`"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover"
            />
          </button>
        </div>
      </div>

      <!-- 建築空間規格與配置 -->
      <div class="mt-14 grid gap-12 lg:grid-cols-12">
        <div class="space-y-6 lg:col-span-7">
          <div class="grid grid-cols-3 gap-6 border-y border-ink/15 py-6">
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-inkMuted">{{ t('stays.areaLabel') }}</p>
              <p class="mt-1 font-serif text-3xl tabular-nums text-ink">{{ staysDetailStore.activeSuite.areaSqm }} m²</p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-inkMuted">{{ t('stays.elevationLabel') }}</p>
              <p class="mt-1 font-serif text-3xl tabular-nums text-ink">{{ staysDetailStore.activeSuite.elevationM }} m</p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-inkMuted">{{ t('stays.guestsLabel') }}</p>
              <p class="mt-1 font-serif text-3xl tabular-nums text-ink">
                {{ staysDetailStore.activeSuite.maxGuests }} {{ t('stays.guestsUnit') }}
              </p>
            </div>
          </div>

          <p class="text-base leading-[1.85] text-ink md:text-lg">
            {{ t(staysDetailStore.activeSuite.summaryKey) }}
          </p>

          <div class="border-l-2 border-bronze pl-6">
            <h2 class="font-mono text-xs uppercase tracking-[0.22em] text-moss">
              {{ t('stays.architectureTitle') }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-inkMuted md:text-base">
              {{ t(staysDetailStore.activeSuite.architectureNoteKey) }}
            </p>
          </div>
        </div>

        <div class="border border-ink/15 bg-linen p-8 lg:col-span-5">
          <h2 class="font-mono text-xs uppercase tracking-[0.24em] text-inkMuted">
            {{ t('stays.amenitiesTitle') }}
          </h2>
          <ul class="mt-6 space-y-4">
            <li
              v-for="featureKey in staysDetailStore.activeSuite.featureKeys"
              :key="featureKey"
              class="flex items-start gap-3 text-sm text-ink"
            >
              <Check class="mt-0.5 h-4 w-4 shrink-0 text-moss" />
              <span>{{ t(featureKey) }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- 下一座山屋引導 -->
      <div class="mt-20 border-t border-ink/15 pt-10">
        <button
          type="button"
          class="group flex w-full items-center justify-between text-left"
          @click="experienceStore.navigateWithCurtain(router, `/stays/${staysDetailStore.nextSuite.slug}`)"
        >
          <div>
            <p class="font-mono text-xs uppercase tracking-[0.24em] text-inkMuted">
              {{ t('stays.nextStay') }}
            </p>
            <p class="mt-2 font-serif text-3xl text-ink transition-colors group-hover:text-moss md:text-5xl">
              {{ t(staysDetailStore.nextSuite.titleKey) }}
            </p>
          </div>
          <ArrowUpRight class="h-8 w-8 text-ink transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  </div>
</template>
