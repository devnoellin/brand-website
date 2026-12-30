import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { findArticleBySlug, JOURNAL_CATALOG } from '@/core/data/journalCatalog'

/**
 * 旅誌文章詳情純狀態倉儲。
 */
export const useJournalDetailStore = defineStore('journalDetail', () => {
  const activeSlug = ref<string>(JOURNAL_CATALOG[0].slug)

  const activeArticle = computed(() => findArticleBySlug(activeSlug.value) ?? JOURNAL_CATALOG[0])

  const nextArticle = computed(() => {
    const idx = JOURNAL_CATALOG.findIndex((item) => item.slug === activeArticle.value.slug)

    return JOURNAL_CATALOG[(idx + 1) % JOURNAL_CATALOG.length] ?? JOURNAL_CATALOG[0]
  })

  return {
    activeSlug,
    activeArticle,
    nextArticle,
  }
})
