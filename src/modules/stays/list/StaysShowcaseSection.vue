<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-vue-next'
import { STAYS_CATALOG } from '@/core/data/staysCatalog'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useStaysListAction } from './useStaysListAction'
import { useStaysListStore } from './useStaysListStore'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
const staysListStore = useStaysListStore()
const staysListAction = useStaysListAction()
</script>

<template>
  <section
    data-header-theme="light"
    class="bg-celadonMist px-6 py-24 text-ink md:px-12 md:py-32"
  >
    <div class="mx-auto max-w-[1360px]">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 class="font-serif text-4xl leading-tight text-ink md:text-6xl">
          {{ t('stays.title') }}
        </h2>
        <button
          type="button"
          class="editorial-link font-mono text-xs uppercase tracking-[0.22em] text-ink"
          @click="experienceStore.navigateWithCurtain(router, '/stays')"
        >
          <span>{{ t('stays.allStaysTitle') }}</span>
          <ArrowUpRight class="h-4 w-4" />
        </button>
      </div>

      <div class="mt-12 grid gap-10 lg:grid-cols-12">
        <div class="flex flex-col divide-y divide-ink/15 border-y border-ink/15 lg:col-span-4 lg:self-start">
          <button
            v-for="(suite, idx) in STAYS_CATALOG"
            :key="suite.slug"
            type="button"
            :class="[
              'group flex items-center justify-between py-6 text-left transition-colors',
              staysListStore.staysActiveSuiteIndex === idx ? 'text-ink' : 'text-inkMuted hover:text-ink',
            ]"
            @click="staysListAction.selectShowcaseSuite(idx)"
          >
            <div class="flex items-baseline gap-4">
              <span class="font-mono text-xs tabular-nums opacity-65">{{ suite.code }}</span>
              <div>
                <p class="font-serif text-2xl">{{ t(suite.titleKey) }}</p>
                <p class="mt-0.5 font-mono text-[11px] uppercase tracking-[0.16em] opacity-60">
                  {{ suite.areaSqm }} m² · {{ suite.elevationM }} m
                </p>
              </div>
            </div>

            <Sparkles
              :class="[
                'h-4 w-4 transition-all duration-500',
                staysListStore.staysActiveSuiteIndex === idx
                  ? 'rotate-90 text-bronze opacity-100'
                  : 'rotate-0 opacity-0 group-hover:opacity-40',
              ]"
            />
          </button>
        </div>

        <div class="space-y-5 lg:col-span-8">
          <div class="relative aspect-[16/10] overflow-hidden bg-charcoal">
            <img
              :src="staysListStore.activeShowcasePhotoSrc"
              :alt="t(staysListStore.activeShowcaseSuite.titleKey)"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover transition-all duration-700 ease-editorial-out"
            />
            <div
              class="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-obsidian/75 px-3 py-2 text-ivory backdrop-blur-md"
            >
              <button
                type="button"
                class="p-1 hover:opacity-70"
                aria-label="Previous photo"
                @click="staysListAction.stepShowcasePhoto(-1)"
              >
                <ArrowLeft class="h-4 w-4" />
              </button>
              <span class="font-mono text-xs tabular-nums">
                0{{ staysListStore.staysActivePhotoIndex + 1 }} / 0{{ staysListStore.activeShowcaseSuite.galleryImages.length }}
              </span>
              <button
                type="button"
                class="p-1 hover:opacity-70"
                aria-label="Next photo"
                @click="staysListAction.stepShowcasePhoto(1)"
              >
                <ArrowRight class="h-4 w-4" />
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-5">
            <div class="flex items-baseline gap-8">
              <span class="font-serif text-3xl tabular-nums text-ink">{{ staysListStore.activeShowcaseSuite.areaSqm }} m²</span>
              <span class="font-mono text-base tabular-nums text-inkMuted">{{ staysListStore.activeShowcaseSuite.ratePerNightTwd }}</span>
            </div>

            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-full bg-obsidian px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-umber"
              @click="experienceStore.navigateWithCurtain(router, `/stays/${staysListStore.activeShowcaseSuite.slug}`)"
            >
              <span>{{ t('stays.viewDetail') }}</span>
              <ArrowUpRight class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
