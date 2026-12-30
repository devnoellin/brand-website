import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { STAYS_CATALOG } from '@/core/data/staysCatalog'
import type { StayFilterCategory } from '../stays.types'

/**
 * 建築居所總覽與首頁精選山屋展示純狀態倉儲。
 */
export const useStaysListStore = defineStore('staysList', () => {
  const activeCategory = ref<StayFilterCategory>('all')
  const staysActiveSuiteIndex = ref(0)
  const staysActivePhotoIndex = ref(0)

  const filteredStays = computed(() => {
    if (activeCategory.value === 'all') {
      return STAYS_CATALOG
    }

    return STAYS_CATALOG.filter((suite) => suite.category === activeCategory.value)
  })

  const activeShowcaseSuite = computed(
    () => STAYS_CATALOG[staysActiveSuiteIndex.value] ?? STAYS_CATALOG[0]
  )

  const activeShowcasePhotoSrc = computed(
    () =>
      activeShowcaseSuite.value.galleryImages[staysActivePhotoIndex.value] ??
      activeShowcaseSuite.value.heroImage
  )

  return {
    activeCategory,
    staysActiveSuiteIndex,
    staysActivePhotoIndex,
    filteredStays,
    activeShowcaseSuite,
    activeShowcasePhotoSrc,
  }
})
