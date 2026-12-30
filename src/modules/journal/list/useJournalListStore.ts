import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { JOURNAL_CATALOG } from '@/core/data/journalCatalog'
import type { JournalFilterCategory } from '../journal.types'

/**
 * 旅誌清單與分類篩選純狀態倉儲。
 */
export const useJournalListStore = defineStore('journalList', () => {
  const activeCategory = ref<JournalFilterCategory>('all')

  const filteredArticles = computed(() => {
    if (activeCategory.value === 'all') {
      return JOURNAL_CATALOG
    }

    return JOURNAL_CATALOG.filter((item) => item.category === activeCategory.value)
  })

  return {
    activeCategory,
    filteredArticles,
  }
})
