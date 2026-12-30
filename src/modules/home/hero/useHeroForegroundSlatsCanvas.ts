import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import {
  drawSteppedAlpineHorizon,
  drawSteppedHangingClouds,
  drawSteppedPixelBirds,
} from './steppedSlatPainters'

/**
 * Hero z-20 全透明前景階梯木柵圖層畫布：
 * 隨 Hero 380vh 捲動進度繪製壓過縮小建築畫框的階梯雲層、山林木柵與即時拍翼像素飛鳥群。
 */
export interface HeroForegroundSlatsProps {
  progress: number
  inkColor: string
}

function drawForegroundFrame(
  canvas: HTMLCanvasElement,
  elapsedSeconds: number,
  props: HeroForegroundSlatsProps
): boolean {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return false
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
  ctx.clearRect(0, 0, width, height)

  if (props.progress <= 0.22) {
    return false
  }

  drawSteppedHangingClouds(ctx, width, height, props.progress, props.inkColor)
  drawSteppedAlpineHorizon(ctx, width, height, props.progress, props.inkColor)
  drawSteppedPixelBirds(ctx, width, height, props.progress, props.inkColor, elapsedSeconds)

  return true
}

export function useHeroForegroundSlatsCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: HeroForegroundSlatsProps
): void {
  let rafId = 0
  let startTime = 0
  let isInViewport = true
  let isReducedMotionPreferred = false
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null

  function shouldAnimateBirds(): boolean {
    return (
      isInViewport &&
      !isReducedMotionPreferred &&
      props.progress > 0.65 &&
      props.progress < 0.995
    )
  }

  function render(now: number): void {
    rafId = 0
    if (!canvasRef.value) {
      return
    }
    if (startTime === 0) {
      startTime = now
    }
    const elapsedSeconds = isReducedMotionPreferred ? 0 : (now - startTime) * 0.001
    const hasDrawn = drawForegroundFrame(canvasRef.value, elapsedSeconds, props)

    if (hasDrawn && shouldAnimateBirds()) {
      rafId = requestAnimationFrame(render)
    }
  }

  function scheduleRender(): void {
    if (rafId !== 0) {
      return
    }
    rafId = requestAnimationFrame(render)
  }

  watch(
    () => props.progress,
    () => scheduleRender()
  )

  onMounted(() => {
    isReducedMotionPreferred = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (canvasRef.value) {
      resizeObserver = new ResizeObserver(() => scheduleRender())
      resizeObserver.observe(canvasRef.value)

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = Boolean(entries[0]?.isIntersecting)
          if (isInViewport) {
            scheduleRender()
          } else if (rafId !== 0) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        },
        { rootMargin: '120px' }
      )
      intersectionObserver.observe(canvasRef.value)
    }
    scheduleRender()
  })

  onUnmounted(() => {
    cancelAnimationFrame(rafId)
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
  })
}
