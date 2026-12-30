<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import ParallaxFrame from '@/components/visual/ParallaxFrame.vue'
import { useStaysListAction } from './useStaysListAction'
import { useStaysListStore } from './useStaysListStore'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
const staysListStore = useStaysListStore()
const staysListAction = useStaysListAction()
</script>

<template>
  <div data-header-theme="light" class="min-h-screen bg-sand pb-28 pt-28 text-ink md:pt-36">
    <div class="mx-auto max-w-[1360px] px-6 md:px-12">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full border border-ink/25 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory"
        @click="experienceStore.navigateWithCurtain(router, '/')"
      >
        <ArrowLeft class="h-3.5 w-3.5" />
        <span>{{ t('nav.back') }}</span>
      </button>

      <div class="mt-10 flex flex-col justify-between gap-8 border-b border-ink/15 pb-12 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-[11px] uppercase tracking-[0.28em] text-inkMuted">
            {{ t('stays.eyebrow') }}
          </p>
          <h1 class="mt-4 font-serif text-4xl leading-tight text-ink md:text-6xl">
            {{ t('stays.allStaysTitle') }}
          </h1>
          <p class="mt-4 text-base leading-relaxed text-inkMuted">
            {{ t('stays.allStaysSubtitle') }}
          </p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <button
            v-for="tab in [
              { id: 'all', label: t('stays.filterAll') },
              { id: 'ridge', label: t('stays.filterRidge') },
              { id: 'pavilion', label: t('stays.filterPavilion') },
              { id: 'forest', label: t('stays.filterForest') },
            ] as const"
            :key="tab.id"
            type="button"
            :class="[
              'rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors',
              staysListStore.activeCategory === tab.id
                ? 'border-ink bg-ink text-ivory'
                : 'border-ink/25 text-inkMuted hover:border-ink hover:text-ink',
            ]"
            @click="staysListAction.selectCategory(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="mt-14 grid gap-10 md:grid-cols-2">
        <article
          v-for="suite in staysListStore.filteredStays"
          :key="suite.slug"
          role="button"
          tabindex="0"
          class="group flex cursor-pointer flex-col justify-between border border-ink/[0.12] bg-linen p-5 transition-colors hover:border-ink/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
          @click="experienceStore.navigateWithCurtain(router, `/stays/${suite.slug}`)"
          @keydown.enter="experienceStore.navigateWithCurtain(router, `/stays/${suite.slug}`)"
          @keydown.space.prevent="experienceStore.navigateWithCurtain(router, `/stays/${suite.slug}`)"
        >
          <div>
            <ParallaxFrame
              :src="suite.heroImage"
              :alt="t(suite.titleKey)"
              aspect-class="aspect-[16/10]"
            />

            <div class="mt-5 flex items-center justify-between font-mono text-xs tabular-nums text-inkMuted">
              <span>{{ suite.code }} · {{ suite.elevationM }} m</span>
              <span>{{ suite.areaSqm }} m²</span>
            </div>

            <h2 class="mt-2 font-serif text-3xl text-ink">
              {{ t(suite.titleKey) }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-inkMuted">
              {{ t(suite.summaryKey) }}
            </p>
          </div>

          <div class="mt-6 flex items-center justify-between border-t border-ink/15 pt-5">
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-inkMuted">
                {{ t('stays.rateLabel') }}
              </p>
              <p class="font-mono text-base tabular-nums text-ink">
                {{ suite.ratePerNightTwd }}
              </p>
            </div>
            <span class="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ink">
              {{ t('stays.viewDetail') }}
              <ArrowUpRight class="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
