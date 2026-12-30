<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useJournalDetailAction } from './useJournalDetailAction'
import { useJournalDetailStore } from './useJournalDetailStore'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const experienceStore = useExperienceStore()
const journalDetailStore = useJournalDetailStore()
const journalDetailAction = useJournalDetailAction()

journalDetailAction.bindRouteSlugSync(route)
</script>

<template>
  <article data-header-theme="light" class="min-h-screen bg-sand pb-28 pt-28 text-ink md:pt-36">
    <div class="mx-auto max-w-[960px] px-6 md:px-10">
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-ink/25 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory"
          @click="experienceStore.navigateWithCurtain(router, '/journal')"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>{{ t('nav.journal') }}</span>
        </button>

        <span class="font-mono text-xs tabular-nums text-inkMuted">
          {{ journalDetailStore.activeArticle.publishedDate }} · {{ journalDetailStore.activeArticle.readingMinutes }} {{ t('journal.readingTimeUnit') }}
        </span>
      </div>

      <header class="mt-10 border-b border-ink/15 pb-10">
        <h1 class="font-serif text-4xl leading-tight text-ink md:text-6xl">
          {{ t(journalDetailStore.activeArticle.titleKey) }}
        </h1>
        <p class="mt-6 text-lg leading-relaxed text-inkMuted">
          {{ t(journalDetailStore.activeArticle.leadKey) }}
        </p>
      </header>

      <div class="mt-10 aspect-[16/10] overflow-hidden bg-charcoal">
        <img
          :src="journalDetailStore.activeArticle.coverImage"
          :alt="t(journalDetailStore.activeArticle.titleKey)"
          fetchpriority="high"
          decoding="async"
          class="h-full w-full object-cover"
        />
      </div>

      <div class="mt-12 space-y-8 text-base leading-[1.95] text-ink md:text-lg">
        <p>{{ t(journalDetailStore.activeArticle.bodyOneKey) }}</p>

        <blockquote class="border-l-2 border-bronze bg-linen px-7 py-6 font-serif text-2xl italic leading-relaxed text-ink">
          {{ t(journalDetailStore.activeArticle.quoteKey) }}
        </blockquote>

        <div class="aspect-[16/10] overflow-hidden bg-charcoal">
          <img
            :src="journalDetailStore.activeArticle.secondaryImage"
            :alt="t(journalDetailStore.activeArticle.titleKey)"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover"
          />
        </div>

        <p>{{ t(journalDetailStore.activeArticle.bodyTwoKey) }}</p>
      </div>

      <div class="mt-20 border-t border-ink/15 pt-10">
        <button
          type="button"
          class="group flex w-full items-center justify-between text-left"
          @click="experienceStore.navigateWithCurtain(router, `/journal/${journalDetailStore.nextArticle.slug}`)"
        >
          <div>
            <p class="font-mono text-xs uppercase tracking-[0.24em] text-inkMuted">
              {{ t('journal.nextArticle') }}
            </p>
            <p class="mt-2 font-serif text-2xl text-ink transition-colors group-hover:text-moss md:text-4xl">
              {{ t(journalDetailStore.nextArticle.titleKey) }}
            </p>
          </div>
          <ArrowUpRight class="h-7 w-7 shrink-0 text-ink transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  </article>
</template>
