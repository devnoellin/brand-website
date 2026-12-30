<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'
import { JOURNAL_CATALOG } from '@/core/data/journalCatalog'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import ParallaxFrame from '@/components/visual/ParallaxFrame.vue'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
</script>

<template>
  <section
    data-header-theme="light"
    class="bg-sand px-6 py-24 text-ink md:px-12 md:py-28"
  >
    <div class="mx-auto max-w-[1360px]">
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-8">
        <h2 class="font-serif text-4xl text-ink md:text-5xl">
          {{ t('journal.title') }}
        </h2>
        <button
          type="button"
          class="editorial-link font-mono text-xs uppercase tracking-[0.22em] text-bronze"
          @click="experienceStore.navigateWithCurtain(router, '/journal')"
        >
          <span>{{ t('journal.viewAll') }}</span>
          <ArrowUpRight class="h-3.5 w-3.5" />
        </button>
      </div>

      <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="article in JOURNAL_CATALOG"
          :key="article.slug"
          role="button"
          tabindex="0"
          class="group cursor-pointer space-y-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
          @click="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
          @keydown.enter="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
          @keydown.space.prevent="experienceStore.navigateWithCurtain(router, `/journal/${article.slug}`)"
        >
          <ParallaxFrame
            :src="article.coverImage"
            :alt="t(article.titleKey)"
            aspect-class="aspect-[4/3]"
          />
          <p class="font-mono text-[11px] tabular-nums text-inkMuted">
            {{ article.publishedDate }}
          </p>
          <h3 class="font-serif text-lg leading-snug text-ink transition-colors group-hover:text-bronze">
            {{ t(article.titleKey) }}
          </h3>
        </article>
      </div>
    </div>
  </section>
</template>
