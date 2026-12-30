import { computed, onMounted, onUnmounted, watch, type Ref } from 'vue'
import { useLenisState } from '@/core/motion/useLenisScroll'
import {
  drawForestLayer,
  drawMistyMountainLayer,
  drawUpperClouds,
  drawValleyMistBand,
  parseHexRgb,
  rgbaOf,
  type RgbTuple,
} from './bridgePainters'

/**
 * 區段過渡帶：
 * - variant='mist'：淺對淺區段的純粹無痕柔霧漸層
 * - variant='forest'：淺轉深區段的柔焦針葉霧林
 * - variant='mountains'：深轉淺區段的柔焦水墨感層疊遠山（與上方霧林維持一致的極簡柔焦語彙）
 */
export interface SlatCurtainBridgeProps {
  topColor: string
  bottomColor: string
  variant: 'mist' | 'forest' | 'mountains'
}

function drawBridgeCanvasFrame(
  canvas: HTMLCanvasElement,
  scrollProgressValue: number,
  props: SlatCurtainBridgeProps
): void {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const rect = canvas.getBoundingClientRect()
  const width = Math.max(1, rect.width)
  const height = Math.max(1, rect.height)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const topRgb = parseHexRgb(props.topColor)
  const bottomRgb = parseHexRgb(props.bottomColor)
  const drift = scrollProgressValue * 96
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height)

  skyGrad.addColorStop(0, props.topColor)
  skyGrad.addColorStop(0.45, props.topColor)
  skyGrad.addColorStop(0.85, rgbaOf(bottomRgb, 0.45))
  skyGrad.addColorStop(1, props.bottomColor)
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, width, height)

  if (props.variant === 'mountains') {
    const cloudRgb: RgbTuple = [232, 240, 236]
    const farCrest: RgbTuple = [178, 198, 189]
    const midCrest: RgbTuple = [212, 226, 219]

    drawUpperClouds(ctx, width, height, cloudRgb, 0.14, drift)
    drawMistyMountainLayer(ctx, width, height, farCrest, bottomRgb, 0.34, 0.18, 0.78, height * 0.64, drift * 0.24, 1.9, 5.0)
    drawValleyMistBand(ctx, width, height, bottomRgb, 0.62, 0.22, drift, 18)
    drawMistyMountainLayer(ctx, width, height, midCrest, bottomRgb, 0.62, 0.46, 0.87, height * 0.54, drift * 0.52, 5.4, 3.2)
    drawValleyMistBand(ctx, width, height, bottomRgb, 0.76, 0.34, drift * 1.15, 31)
    drawMistyMountainLayer(ctx, width, height, bottomRgb, bottomRgb, 0.96, 1, 0.96, height * 0.44, drift * 0.88, 9.2, 2.2)
  } else {
    const mistRgb: RgbTuple = [236, 243, 239]
    const cloudRgb: RgbTuple = [250, 253, 251]

    drawUpperClouds(ctx, width, height, cloudRgb, 0.62, drift)
    drawForestLayer(ctx, width, height, bottomRgb, 0.28, 0.66, height * 0.42, 22, drift * 0.25, 1.1, 4.2)
    drawValleyMistBand(ctx, width, height, mistRgb, 0.58, 0.55, drift, 10)
    drawForestLayer(ctx, width, height, bottomRgb, 0.54, 0.76, height * 0.5, 26, drift * 0.55, 2.7, 2.6)
    drawValleyMistBand(ctx, width, height, mistRgb, 0.72, 0.48, drift * 1.25, 25)
    drawForestLayer(ctx, width, height, bottomRgb, 1, 0.86, height * 0.56, 30, drift * 0.95, 4.3, 1.8)
  }

  const edgeGrad = ctx.createLinearGradient(0, 0, 0, height)
  const isMountains = props.variant === 'mountains'

  edgeGrad.addColorStop(0, props.topColor)
  edgeGrad.addColorStop(isMountains ? 0.18 : 0.16, rgbaOf(topRgb, 0))
  edgeGrad.addColorStop(isMountains ? 0.8 : 0.76, rgbaOf(bottomRgb, 0))
  edgeGrad.addColorStop(isMountains ? 0.94 : 0.92, rgbaOf(bottomRgb, isMountains ? 0.9 : 0.88))
  edgeGrad.addColorStop(1, props.bottomColor)
  ctx.fillStyle = edgeGrad
  ctx.fillRect(0, 0, width, height)
}

export function useSlatCurtainBridgeCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: SlatCurtainBridgeProps
) {
  const { scrollProgress } = useLenisState()
  let pendingRafId = 0
  let isInViewport = true
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null

  const mistGradientStyle = computed(() => ({
    background: `linear-gradient(180deg, ${props.topColor} 0%, ${props.bottomColor} 100%)`,
  }))

  function renderCanvas(): void {
    pendingRafId = 0
    if (!isInViewport || props.variant === 'mist' || !canvasRef.value) {
      return
    }
    drawBridgeCanvasFrame(canvasRef.value, scrollProgress.value, props)
  }

  function scheduleRender(): void {
    if (props.variant === 'mist' || !isInViewport || pendingRafId !== 0) {
      return
    }
    pendingRafId = requestAnimationFrame(renderCanvas)
  }

  watch(scrollProgress, () => {
    scheduleRender()
  })

  onMounted(() => {
    if (props.variant === 'mist' || !canvasRef.value) {
      return
    }
    resizeObserver = new ResizeObserver(() => scheduleRender())
    resizeObserver.observe(canvasRef.value)

    intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = Boolean(entries[0]?.isIntersecting)
        if (isInViewport) {
          scheduleRender()
        }
      },
      { rootMargin: '120px' }
    )
    intersectionObserver.observe(canvasRef.value)
    scheduleRender()
  })

  onUnmounted(() => {
    cancelAnimationFrame(pendingRafId)
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
  })

  return {
    mistGradientStyle,
  }
}
