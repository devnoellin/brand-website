import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { findStayBySlug, STAYS_CATALOG } from '@/core/data/staysCatalog'

/**
 * 單棟山屋獨立鑑賞頁純狀態倉儲。
 */
export const useStaysDetailStore = defineStore('staysDetail', () => {
  const activeSlug = ref<string>(STAYS_CATALOG[0].slug)
  const selectedImageIndex = ref(0)

  const activeSuite = computed(() => findStayBySlug(activeSlug.value) ?? STAYS_CATALOG[0])

  const nextSuite = computed(() => {
    const currentIdx = STAYS_CATALOG.findIndex((item) => item.slug === activeSuite.value.slug)

    return STAYS_CATALOG[(currentIdx + 1) % STAYS_CATALOG.length] ?? STAYS_CATALOG[0]
  })

  const activeGalleryImage = computed(
    () => activeSuite.value.galleryImages[selectedImageIndex.value] ?? activeSuite.value.heroImage
  )

  return {
    activeSlug,
    selectedImageIndex,
    activeSuite,
    nextSuite,
    activeGalleryImage,
  }
})
