import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ActiveSeason } from './seasons.types'
import { SEASON_MIDPOINT_RATIO, computeSeasonDialPoint } from './seasonsConstants'

/**
 * 雙季光柵弧形撥盤純狀態倉儲（僅含響應式狀態與唯讀計算屬性，所有修改均由 useSeasonsAction 協調）。
 */
export const useSeasonsStore = defineStore('seasons', () => {
  const dialProgress = ref(0)

  const activeSeason = computed<ActiveSeason>(() =>
    dialProgress.value >= SEASON_MIDPOINT_RATIO ? 'winter' : 'summer'
  )
  const dialPoint = computed(() => computeSeasonDialPoint(dialProgress.value))

  return {
    dialProgress,
    activeSeason,
    dialPoint,
  }
})
