<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import ParallaxFrame from '@/components/visual/ParallaxFrame.vue'
import { useJournalListAction } from './useJournalListAction'
import { useJournalListStore } from './useJournalListStore'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
const journalListStore = useJournalListStore()
const journalListAction = useJournalListAction()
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
            {{ t('journal.eyebrow') }}
          </p>
          <h1 class="mt-4 font-serif text-4xl leading-tight text-ink md:text-6xl">
            {{ t('journal.title') }}
          </h1>
          <p class="mt-4 text-base leading-relaxed text-inkMuted">
            {{ t('journal.subtitle') }}
          </p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <button
            v-for="tab in [
              { id: 'all', label: t('journal.filterAll') },
              { id: 'expedition', label: t('journal.filterExpedition') },
              { id: 'architecture', label: t('journal.filterArchitecture') },
            ] as const"
            :key="tab.id"
            type="button"
            :class="[
              'rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors',
              journalListStore.activeCategory === tab.id
                ? 'border-ink bg-ink text-ivory'
                : 'border-ink/25 text-inkMuted hover:border-ink hover:text-ink',
            ]"
            @click="journalListAction.selectCategory(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="mt-14 grid gap-10 md:grid-cols-2">
        <article
          v-for="article in journalListStore.filteredArticles"
          :key="article.slug"
          role="button"
          tabindex="0"
          class="group flex cursor-pointer flex-col justify-between border border-ink/[0.12] bg-linen p-5 transition-colors hover:border-ink/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
          @click="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
          @keydown.enter="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
          @keydown.space.prevent="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
        >
          <div>
            <ParallaxFrame
              :src="article.coverImage"
              :alt="t(article.titleKey)"
              aspect-class="aspect-[16/10]"
            />
            <div class="mt-5 flex items-center justify-between font-mono text-xs tabular-nums text-inkMuted">
              <span>{{ article.publishedDate }}</span>
              <span>{{ article.readingMinutes }} {{ t('journal.readingTimeUnit') }}</span>
            </div>
            <h2 class="mt-2 font-serif text-3xl leading-snug text-ink">
              {{ t(article.titleKey) }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-inkMuted">
              {{ t(article.excerptKey) }}
            </p>
          </div>

          <div class="mt-6 flex items-center justify-between border-t border-ink/15 pt-4 text-xs uppercase tracking-[0.2em] text-ink">
            <span>{{ t('journal.readArticle') }}</span>
            <ArrowUpRight class="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
