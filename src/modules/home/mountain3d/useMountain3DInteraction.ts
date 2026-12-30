import { computed, onMounted, ref, watch, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLenisState } from '@/core/motion/useLenisScroll'
import type { SummitBeacon } from './alpine3dGeometry'
import {
  DEFAULT_VIEWPORT_HEIGHT,
  MOUNTAIN_DRAG_PITCH_SENSITIVITY,
  MOUNTAIN_DRAG_YAW_SENSITIVITY,
  MOUNTAIN_MAX_PITCH_OFFSET,
  MOUNTAIN_MIN_PITCH_OFFSET,
  MOUNTAIN_SUMMIT_SPECS,
  clampRange,
  clampUnit,
  computeAzimuthLabel,
} from '../homeHeroConstants'

/**
 * 3D 群山舞台的捲動進度同步、指標拖曳旋轉與峰頂座標標記互動邏輯。
 */
export function useMountain3DInteraction(stageRef: Ref<HTMLElement | null>) {
  const { t } = useI18n()
  const { scrollY } = useLenisState()

  const scrollProgress = ref(0)
  const dragYawOffset = ref(0)
  const dragPitchOffset = ref(0)
  const isDragging = ref(false)

  let lastPointerX = 0
  let lastPointerY = 0

  const azimuthDegrees = computed(() =>
    computeAzimuthLabel(scrollProgress.value, dragYawOffset.value)
  )

  const summitBeacons = computed<SummitBeacon[]>(() =>
    MOUNTAIN_SUMMIT_SPECS.map((spec) => ({
      x: spec.x,
      z: spec.z,
      label: t(spec.labelKey),
      elevation: spec.elevation,
      isPrimary: spec.isPrimary || undefined,
    }))
  )

  function handlePointerDown(event: PointerEvent): void {
    isDragging.value = true
    lastPointerX = event.clientX
    lastPointerY = event.clientY
    ;(event.currentTarget as HTMLElement | null)?.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!isDragging.value) {
      return
    }
    const dx = event.clientX - lastPointerX
    const dy = event.clientY - lastPointerY

    lastPointerX = event.clientX
    lastPointerY = event.clientY

    dragYawOffset.value += dx * MOUNTAIN_DRAG_YAW_SENSITIVITY
    dragPitchOffset.value = clampRange(
      dragPitchOffset.value + dy * MOUNTAIN_DRAG_PITCH_SENSITIVITY,
      MOUNTAIN_MIN_PITCH_OFFSET,
      MOUNTAIN_MAX_PITCH_OFFSET
    )
  }

  function handlePointerUp(): void {
    isDragging.value = false
  }

  function syncScrollProgress(): void {
    const el = stageRef.value

    if (!el) {
      return
    }
    const rect = el.getBoundingClientRect()
    const viewportH = window.innerHeight || DEFAULT_VIEWPORT_HEIGHT
    const travel = Math.max(1, viewportH + rect.height)

    scrollProgress.value = clampUnit((viewportH - rect.top) / travel)
  }

  watch(scrollY, () => {
    syncScrollProgress()
  })

  onMounted(() => {
    syncScrollProgress()
  })

  return {
    scrollProgress,
    dragYawOffset,
    dragPitchOffset,
    azimuthDegrees,
    summitBeacons,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  }
}
