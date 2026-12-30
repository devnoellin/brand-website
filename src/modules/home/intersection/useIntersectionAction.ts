import { watch, type Ref, type WatchStopHandle } from 'vue'
import { useLenisState } from '@/core/motion/useLenisScroll'
import {
  INTERSECTION_HALF_RATIO,
  INTERSECTION_POINTER_PHASE_SPAN,
  clampUnit,
  computeIntersectionScrollProgress,
} from './intersectionConstants'
import { useIntersectionStore } from './useIntersectionStore'

function computePointerPhase(event: PointerEvent): number | null {
  const target = event.currentTarget as HTMLElement | null

  if (!target) {
    return null
  }
  const rect = target.getBoundingClientRect()
  const norm = (event.clientX - rect.left) / Math.max(1, rect.width)

  return Number(((norm - INTERSECTION_HALF_RATIO) * INTERSECTION_POINTER_PHASE_SPAN).toFixed(2))
}

/**
 * 協調光柵交集顯像劇場的場景切換、表面極性反轉、捲動進度監聽與指標相位控制。
 */
export function useIntersectionAction() {
  const intersectionStore = useIntersectionStore()
  const { scrollY } = useLenisState()
  let stopScrollWatch: WatchStopHandle | null = null

  function selectScene(index: number): void {
    intersectionStore.activeIndex = index
  }

  function toggleSurface(): void {
    intersectionStore.surfaceMode =
      intersectionStore.surfaceMode === 'lightBg' ? 'darkBg' : 'lightBg'
  }

  function syncScroll(element: HTMLElement | null, shouldClearManualPhase = false): void {
    const progress = computeIntersectionScrollProgress(element)

    if (progress !== null) {
      intersectionStore.scrollProgress = clampUnit(progress)
    }
    if (shouldClearManualPhase) {
      intersectionStore.manualPhase = null
    }
  }

  function bindScroll(stageRef: Ref<HTMLElement | null>): void {
    syncScroll(stageRef.value)
    if (stopScrollWatch) {
      stopScrollWatch()
    }
    stopScrollWatch = watch(scrollY, () => {
      syncScroll(stageRef.value, true)
    })
  }

  function unbindScroll(): void {
    if (stopScrollWatch) {
      stopScrollWatch()
      stopScrollWatch = null
    }
  }

  function updatePointerPhase(event: PointerEvent): void {
    const phase = computePointerPhase(event)

    if (phase !== null) {
      intersectionStore.manualPhase = phase
    }
  }

  function clearManualPhase(): void {
    intersectionStore.manualPhase = null
  }

  function updateSliderPhase(event: Event): void {
    const input = event.target as HTMLInputElement | null

    if (!input) {
      return
    }
    intersectionStore.manualPhase = Number(input.value)
  }

  return {
    selectScene,
    toggleSurface,
    syncScroll,
    bindScroll,
    unbindScroll,
    updatePointerPhase,
    clearManualPhase,
    updateSliderPhase,
  }
}
