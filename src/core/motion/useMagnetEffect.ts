import { computed, ref } from 'vue'

const HALF_RATIO = 0.5
const FIXED_PRECISION_ONE = 1
const DEFAULT_MAGNET_INNER_FACTOR = 0.45
const DEFAULT_MAGNET_MAX_OFFSET_PX = 18

function clampRange(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * 通用磁吸細圓圈 CTA 的指標偏移與雙層視差樣式 Composable。
 */
export function useMagnetEffect() {
  const magnetX = ref(0)
  const magnetY = ref(0)

  const magnetOuterStyle = computed(() => ({
    transform: `translate3d(${magnetX.value.toFixed(FIXED_PRECISION_ONE)}px, ${magnetY.value.toFixed(FIXED_PRECISION_ONE)}px, 0)`,
  }))

  const magnetInnerStyle = computed(() => {
    const innerX = (magnetX.value * DEFAULT_MAGNET_INNER_FACTOR).toFixed(FIXED_PRECISION_ONE)
    const innerY = (magnetY.value * DEFAULT_MAGNET_INNER_FACTOR).toFixed(FIXED_PRECISION_ONE)

    return {
      transform: `translate3d(${innerX}px, ${innerY}px, 0)`,
    }
  })

  function handleMagnetMove(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null

    if (!target) {
      return
    }
    const rect = target.getBoundingClientRect()
    const halfW = rect.width * HALF_RATIO
    const halfH = rect.height * HALF_RATIO
    const dx = (event.clientX - (rect.left + halfW)) / halfW
    const dy = (event.clientY - (rect.top + halfH)) / halfH

    magnetX.value = clampRange(
      dx * DEFAULT_MAGNET_MAX_OFFSET_PX,
      -DEFAULT_MAGNET_MAX_OFFSET_PX,
      DEFAULT_MAGNET_MAX_OFFSET_PX
    )
    magnetY.value = clampRange(
      dy * DEFAULT_MAGNET_MAX_OFFSET_PX,
      -DEFAULT_MAGNET_MAX_OFFSET_PX,
      DEFAULT_MAGNET_MAX_OFFSET_PX
    )
  }

  function resetMagnet(): void {
    magnetX.value = 0
    magnetY.value = 0
  }

  return {
    magnetOuterStyle,
    magnetInnerStyle,
    handleMagnetMove,
    resetMagnet,
  }
}
