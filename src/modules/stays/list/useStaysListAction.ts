import { STAYS_CATALOG } from '@/core/data/staysCatalog'
import type { StayFilterCategory } from '../stays.types'
import { useStaysListStore } from './useStaysListStore'

/**
 * 協調山屋總覽分類篩選與首頁精選山屋切換動作。
 */
export function useStaysListAction() {
  const staysListStore = useStaysListStore()

  function selectCategory(category: StayFilterCategory): void {
    staysListStore.activeCategory = category
  }

  function selectShowcaseSuite(index: number): void {
    staysListStore.staysActiveSuiteIndex = index
    staysListStore.staysActivePhotoIndex = 0
  }

  function stepShowcasePhoto(delta: number): void {
    const suite = STAYS_CATALOG[staysListStore.staysActiveSuiteIndex] ?? STAYS_CATALOG[0]
    const total = suite.galleryImages.length

    staysListStore.staysActivePhotoIndex = (staysListStore.staysActivePhotoIndex + delta + total) % total
  }

  return {
    selectCategory,
    selectShowcaseSuite,
    stepShowcasePhoto,
  }
}
