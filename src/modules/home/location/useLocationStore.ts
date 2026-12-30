import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { SANCTUARY_LANDMARKS } from '@/core/data/locationCatalog'
import { LOCATION_RING_CIRCUMFERENCE } from './locationConstants'

/**
 * 破格 4 層秘境地標疊層地圖純狀態倉儲（僅含響應式狀態與唯讀計算屬性，所有修改均由 useLocationAction 協調）。
 */
export const useLocationStore = defineStore('location', () => {
  const activeIndex = ref(0)

  const activeLandmark = computed(
    () => SANCTUARY_LANDMARKS[activeIndex.value] ?? SANCTUARY_LANDMARKS[0]
  )
  const ringDashOffset = computed(() => {
    const ratio = (activeIndex.value + 1) / SANCTUARY_LANDMARKS.length

    return LOCATION_RING_CIRCUMFERENCE * (1 - ratio)
  })

  return {
    activeIndex,
    activeLandmark,
    ringDashOffset,
  }
})
