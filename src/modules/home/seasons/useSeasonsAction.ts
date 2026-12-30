import { useAmbientAudio } from '@/core/motion/useAmbientAudio'
import type { ActiveSeason } from './seasons.types'
import { clampUnit } from './seasonsConstants'
import { useSeasonsStore } from './useSeasonsStore'

/**
 * 協調雙季弧形撥盤拖曳、季節快速切換與環境聲景共振調頻。
 */
export function useSeasonsAction() {
  const seasonsStore = useSeasonsStore()
  const { tuneSeasonResonance } = useAmbientAudio()
  let isDragging = false

  function selectSeason(season: ActiveSeason): void {
    seasonsStore.dialProgress = season === 'summer' ? 0 : 1
    tuneSeasonResonance(season)
  }

  function updateDialByPointer(clientX: number, container: HTMLElement | null): void {
    if (!container) {
      return
    }
    const rect = container.getBoundingClientRect()
    const raw = (clientX - rect.left) / Math.max(1, rect.width)

    seasonsStore.dialProgress = clampUnit(raw)
    tuneSeasonResonance(seasonsStore.activeSeason)
  }

  function snapDial(): void {
    selectSeason(seasonsStore.activeSeason)
  }

  function handlePointerDown(event: PointerEvent): void {
    const container = event.currentTarget as HTMLElement | null

    isDragging = true
    container?.setPointerCapture(event.pointerId)
    updateDialByPointer(event.clientX, container)
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!isDragging) {
      return
    }
    updateDialByPointer(event.clientX, event.currentTarget as HTMLElement | null)
  }

  function handlePointerUp(): void {
    if (!isDragging) {
      return
    }
    isDragging = false
    snapDial()
  }

  return {
    selectSeason,
    updateDialByPointer,
    snapDial,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  }
}
