import { onMounted, onUnmounted, type Ref } from 'vue'
import {
  createSlatSurfaceBuffer,
  loadCanvasImage,
  sampleCoverImageBuffer,
  type SlatSurfaceBuffer,
} from '@/core/canvas/slatShaderUtils'

/**
 * 淺青綠高山攝影木柵著色器 ＋ 捲動聯動前景漸尖柵欄疊層（Uint32Array + Path2D）
 */
export interface AlpineSlatDioramaProps {
  imageSrc: string
  scrollProgress: number
  pointerX: number
  isCompact: boolean
  edgeColorTop: string
  edgeColorBottom: string
}

function drawContinuousFenceOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  props: AlpineSlatDioramaProps
): void {
  const pitch = width < 640 ? 10 : 14
  const count = Math.ceil(width / pitch) + 4
  const scrollWavePhase = props.scrollProgress * Math.PI * 3.2
  const horizontalGlide = (((props.scrollProgress * 64 + props.pointerX * 18) % pitch) + pitch) % pitch

  const frontPicketPath = new Path2D()
  const celadonHighlightPath = new Path2D()
  const topFringePath = new Path2D()
  const bottomFringePath = new Path2D()

  for (let i = -2; i < count; i += 1) {
    const x = i * pitch - horizontalGlide
    const normX = Math.max(0, Math.min(1, x / width))

    const mountainWave =
      Math.sin(normX * Math.PI * 2.1 + scrollWavePhase * 0.55) * height * 0.11 +
      Math.cos(normX * Math.PI * 4.5 - scrollWavePhase * 0.35 + elapsed * 0.7) * height * 0.045
    const picketTop = Math.max(
      props.isCompact ? height * 0.22 : height * 0.14,
      height * (props.isCompact ? 0.42 : 0.34) + mountainWave
    )
    const picketW = Math.max(1.1, pitch * 0.18)

    frontPicketPath.moveTo(x - picketW * 0.95, height)
    frontPicketPath.lineTo(x + picketW * 0.95, height)
    frontPicketPath.lineTo(x + 0.45, picketTop)
    frontPicketPath.lineTo(x - 0.45, picketTop)
    frontPicketPath.closePath()

    celadonHighlightPath.rect(x + picketW * 0.85, 0, 0.9, height)
    if (i % 2 === 0) {
      frontPicketPath.rect(x - 1.5, picketTop - 2, 3, 2.4)
    }

    if (!props.isCompact) {
      const topNeedleH =
        16 +
        Math.abs(Math.sin(normX * Math.PI * 3.4 + scrollWavePhase * 0.6)) * 28 +
        Math.cos(i * 0.5 + elapsed * 0.9) * 5

      topFringePath.moveTo(x - pitch * 0.48, 0)
      topFringePath.lineTo(x + pitch * 0.48, 0)
      topFringePath.lineTo(x + 0.7, topNeedleH)
      topFringePath.lineTo(x - 0.7, topNeedleH)
      topFringePath.closePath()

      const bottomNeedleH =
        20 +
        Math.abs(Math.cos(normX * Math.PI * 2.8 - scrollWavePhase * 0.65)) * 34 +
        Math.sin(i * 0.45 + elapsed * 0.8) * 6

      bottomFringePath.moveTo(x - pitch * 0.48, height)
      bottomFringePath.lineTo(x + pitch * 0.48, height)
      bottomFringePath.lineTo(x + 0.7, height - bottomNeedleH)
      bottomFringePath.lineTo(x - 0.7, height - bottomNeedleH)
      bottomFringePath.closePath()
    }
  }

  ctx.fillStyle = 'rgba(30, 48, 41, 0.34)'
  ctx.fill(frontPicketPath)
  ctx.fillStyle = 'rgba(186, 210, 198, 0.24)'
  ctx.fill(celadonHighlightPath)

  if (!props.isCompact) {
    ctx.fillStyle = props.edgeColorTop
    ctx.fill(topFringePath)
    ctx.fillStyle = props.edgeColorBottom
    ctx.fill(bottomFringePath)
  }
}

function syncCanvasSize(canvas: HTMLCanvasElement): { width: number; height: number; dpr: number } {
  const rect = canvas.getBoundingClientRect()
  const width = Math.max(1, rect.width)
  const height = Math.max(1, rect.height)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const pixelW = Math.floor(width * dpr)
  const pixelH = Math.floor(height * dpr)

  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW
    canvas.height = pixelH
  }

  return { width, height, dpr }
}

function renderSlatPixels(
  activeSurface: SlatSurfaceBuffer,
  luma: Float32Array,
  elapsed: number,
  props: AlpineSlatDioramaProps
): void {
  const { width: w, height: h, uint32: outUint32 } = activeSurface
  const bgR = 220
  const bgG = 230
  const bgB = 223
  const dR = 30 - bgR
  const dG = 45 - bgG
  const dB = 39 - bgB
  const pitch = 4
  const halfPitch = pitch * 0.5
  const panOffset = (props.scrollProgress - 0.5) * 26 + props.pointerX * 14

  for (let x = 0; x < w; x += 1) {
    const col = Math.floor(x / pitch)
    const distFromCenter = Math.abs((x % pitch) + 0.5 - halfPitch)
    const normX = x / w

    const windPicket = Math.sin(elapsed * 1.1 + col * 0.22 + props.scrollProgress * 4.5) * 0.032
    const picketSkyBase = (props.isCompact ? 0.5 : 0.34) + Math.sin(normX * Math.PI * 1.6) * 0.06
    const baseSampleX = col * pitch + halfPitch + panOffset
    const treeWindMask = normX > 0.64 ? Math.min(1, (normX - 0.64) / 0.14) : 0

    for (let y = 0; y < h; y += 1) {
      const normY = y / h
      const rowOffset = y * w
      const canopyHeightWeight = Math.max(0, 1 - normY / 0.82)
      const windShear =
        treeWindMask > 0
          ? Math.sin(elapsed * 1.55 - normY * 5.2) * 3.0 * treeWindMask * canopyHeightWeight
          : 0
      const sampleX = Math.max(0, Math.min(w - 1, (baseSampleX + windShear) | 0))

      let darkness = 1 - (luma[rowOffset + sampleX] ?? 0)

      if (normY > picketSkyBase + windPicket && darkness < 0.2) {
        const skyFade = Math.min(1, (normY - (picketSkyBase + windPicket)) * 2.4)

        darkness = Math.max(darkness, skyFade * 0.2)
      }

      const halfW = darkness * (halfPitch * 0.94)
      const cov = Math.max(0, Math.min(1, halfW - distFromCenter + 0.5))

      const r = (bgR + dR * cov) | 0
      const g = (bgG + dG * cov) | 0
      const b = (bgB + dB * cov) | 0

      outUint32[rowOffset + x] = (255 << 24) | (b << 16) | (g << 8) | r
    }
  }
}

interface DioramaSurfaceState {
  sourceImg: HTMLImageElement | null
  sourceLuma: Float32Array | null
  surface: SlatSurfaceBuffer | null
  startTime: number
}

function ensureDioramaBuffers(
  state: DioramaSurfaceState,
  displayW: number,
  displayH: number,
  isCompact: boolean
): void {
  const aspect = displayH / Math.max(1, displayW)
  const targetW = displayW < 640 ? 520 : 800
  const targetH = Math.max(240, Math.min(540, Math.round(targetW * aspect)))

  if (
    state.surface &&
    state.surface.width === targetW &&
    state.surface.height === targetH &&
    state.sourceLuma
  ) {
    return
  }

  state.surface = createSlatSurfaceBuffer(targetW, targetH)
  state.sourceLuma = state.sourceImg
    ? sampleCoverImageBuffer(state.sourceImg, targetW, targetH, {
        padScale: 1.08,
        verticalAlign: isCompact ? 1 : 0.65,
        insetVerticalAlign: isCompact ? 0.85 : 0.55,
        gamma: 0.92,
        minRange: 0.25,
      }).luma
    : null
}

function renderDioramaFrame(
  canvas: HTMLCanvasElement,
  state: DioramaSurfaceState,
  now: number,
  isReducedMotionPreferred: boolean,
  props: AlpineSlatDioramaProps
): void {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const { width, height, dpr } = syncCanvasSize(canvas)

  ensureDioramaBuffers(state, width, height, props.isCompact)
  if (!state.surface || !state.sourceLuma) {
    return
  }

  if (state.startTime === 0) {
    state.startTime = now
  }
  const elapsed = isReducedMotionPreferred ? 0 : (now - state.startTime) * 0.001

  renderSlatPixels(state.surface, state.sourceLuma, elapsed, props)

  state.surface.ctx.putImageData(state.surface.imageData, 0, 0)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(state.surface.canvas, 0, 0, width, height)

  drawContinuousFenceOverlay(ctx, width, height, elapsed, props)
}

export function useAlpineSlatDioramaCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: AlpineSlatDioramaProps
): void {
  const state: DioramaSurfaceState = {
    sourceImg: null,
    sourceLuma: null,
    surface: null,
    startTime: 0,
  }
  let rafId = 0
  let isInViewport = true
  let isReducedMotionPreferred = false
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null

  function drawFrame(now: number): void {
    rafId = 0
    if (!isInViewport || !canvasRef.value || !state.sourceImg) {
      return
    }
    renderDioramaFrame(canvasRef.value, state, now, isReducedMotionPreferred, props)

    if (isInViewport && !isReducedMotionPreferred) {
      rafId = requestAnimationFrame(drawFrame)
    }
  }

  function startLoop(): void {
    if (!isInViewport || rafId !== 0) {
      return
    }
    rafId = requestAnimationFrame(drawFrame)
  }

  function stopLoop(): void {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  onMounted(() => {
    isReducedMotionPreferred = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    void loadCanvasImage(props.imageSrc).then((img) => {
      state.sourceImg = img
      state.sourceLuma = null
      startLoop()
    })

    if (canvasRef.value) {
      resizeObserver = new ResizeObserver(() => {
        if (isInViewport && rafId === 0) {
          startLoop()
        }
      })
      resizeObserver.observe(canvasRef.value)

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = Boolean(entries[0]?.isIntersecting)
          if (isInViewport) {
            startLoop()
          } else {
            stopLoop()
          }
        },
        { rootMargin: '80px' }
      )
      intersectionObserver.observe(canvasRef.value)
    }
  })

  onUnmounted(() => {
    stopLoop()
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
  })
}
