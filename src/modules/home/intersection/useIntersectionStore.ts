import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { IntersectionSurfaceMode } from './intersection.types'
import {
  INTERSECTION_HALF_RATIO,
  OPTICAL_SCENES,
  computeIntersectionOpticalState,
} from './intersectionConstants'

/**
 * 光柵交集顯像劇場純狀態倉儲（僅含響應式狀態與唯讀計算屬性，所有修改均由 useIntersectionAction 協調）。
 */
export const useIntersectionStore = defineStore('intersection', () => {
  const activeIndex = ref(0)
  const scrollProgress = ref(INTERSECTION_HALF_RATIO)
  const manualPhase = ref<number | null>(null)
  const surfaceMode = ref<IntersectionSurfaceMode>('lightBg')

  const activeScene = computed(() => OPTICAL_SCENES[activeIndex.value] ?? OPTICAL_SCENES[0])
  const opticalState = computed(() =>
    computeIntersectionOpticalState(scrollProgress.value, manualPhase.value)
  )

  return {
    activeIndex,
    scrollProgress,
    manualPhase,
    surfaceMode,
    activeScene,
    opticalState,
  }
})
