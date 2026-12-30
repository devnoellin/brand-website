import type { JournalFilterCategory } from '../journal.types'
import { useJournalListStore } from './useJournalListStore'

/**
 * 協調旅誌清單分類篩選切換。
 */
export function useJournalListAction() {
  const journalListStore = useJournalListStore()

  function selectCategory(category: JournalFilterCategory): void {
    journalListStore.activeCategory = category
  }

  return {
    selectCategory,
  }
}
