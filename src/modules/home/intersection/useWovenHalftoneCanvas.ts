import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import {
  createSlatSurfaceBuffer,
  loadCanvasImage,
  sampleCoverImageBuffer,
  type SampledImageBuffer,
  type SlatSurfaceBuffer,
} from '@/core/canvas/slatShaderUtils'

/**
 * 連續可變寬度抗鋸齒垂直木柵版畫光學交集引擎（Uint32Array 像素著色器，單次 putImageData）
 * 支援 colorReveal (0 → 1) 平滑漸變：於捲動前中段呈現淺青綠木柵版畫與雙景交集，
 * 捲動至底部時逐步將真實彩色原圖色澤由木柵縫隙自然滲出並過渡至完整高清彩色實景。
 */
export interface WovenHalftoneProps {
  imageSrc: string
  secondaryImageSrc: string
  blend: number
  phase: number
  reveal: number
  colorReveal: number
  mode: 'darkBg' | 'lightBg'
  slatPitch: number
}

interface HalftoneSurfaceState {
  primaryImg: HTMLImageElement | null
  secondaryImg: HTMLImageElement | null
  primaryPhoto: SampledImageBuffer | null
  secondaryPhoto: SampledImageBuffer | null
  surface: SlatSurfaceBuffer | null
}

function ensureBuffers(state: HalftoneSurfaceState, displayW: number, displayH: number): void {
  const aspect = displayH / Math.max(1, displayW)
  const targetW = displayW < 640 ? 480 : 760
  const targetH = Math.max(220, Math.min(540, Math.round(targetW * aspect)))

  if (
    state.surface &&
    state.surface.width === targetW &&
    state.surface.height === targetH &&
    state.primaryPhoto
  ) {
    return
  }

  state.surface = createSlatSurfaceBuffer(targetW, targetH)
  const opts = { gamma: 0.88, minRange: 0.28 }

  state.primaryPhoto = state.primaryImg
    ? sampleCoverImageBuffer(state.primaryImg, targetW, targetH, opts)
    : null
  state.secondaryPhoto = state.secondaryImg
    ? sampleCoverImageBuffer(state.secondaryImg, targetW, targetH, opts)
    : null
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

function resolvePalette(isLight: boolean) {
  const bgR = isLight ? 220 : 29
  const bgG = isLight ? 230 : 41
  const bgB = isLight ? 223 : 36
  const fgR = isLight ? 30 : 214
  const fgG = isLight ? 45 : 228
  const fgB = isLight ? 39 : 219

  return { bgR, bgG, bgB, dR: fgR - bgR, dG: fgG - bgG, dB: fgB - bgB }
}

function renderHalftonePixels(
  activeSurface: SlatSurfaceBuffer,
  primary: SampledImageBuffer,
  secondaryLuma: Float32Array | null,
  colorMix: number,
  phase: number,
  isLight: boolean,
  props: WovenHalftoneProps
): void {
  const { width: w, height: h, uint32: outUint32 } = activeSurface
  const { luma: pLuma, rgb: pRgb } = primary
  const { bgR, bgG, bgB, dR, dG, dB } = resolvePalette(isLight)

  const pitch = Math.max(3, props.slatPitch)
  const halfPitch = pitch * 0.5
  const blend = Math.max(0, Math.min(1, props.blend)) * (1 - colorMix * 0.9)
  const phaseAbs = Math.abs(phase) * (1 - colorMix * 0.85)
  const shiftPx = Math.round(phase * 36 * (1 - colorMix * 0.85))
  const colorTint = Math.min(1, colorMix * 1.15)
  const slatRelease = Math.pow(colorMix, 1.35)

  for (let x = 0; x < w; x += 1) {
    const col = Math.floor(x / pitch)
    const distFromCenter = Math.abs((x % pitch) + 0.5 - halfPitch)
    const colSampleX = Math.min(w - 1, col * pitch + Math.floor(halfPitch))
    const secSampleX = Math.max(0, Math.min(w - 1, colSampleX + shiftPx))

    const wave = 0.5 + 0.5 * Math.cos((col * 0.28 + phase * 10) * Math.PI)
    const aperture = (1 - phaseAbs * 0.42 * (1 - wave)) * props.reveal
    const colDelta = col % 2 === 1 ? phaseAbs * 0.34 : -phaseAbs * 0.12
    const colBlend = secondaryLuma ? Math.max(0, Math.min(1, blend + colDelta)) : 0

    for (let y = 0; y < h; y += 1) {
      const rowOffset = y * w
      const pixelIdx = rowOffset + x
      const lumaSample = pLuma[rowOffset + colSampleX] ?? 0
      const secondarySample = secondaryLuma ? (secondaryLuma[rowOffset + secSampleX] ?? 0) : 0
      const mixed = secondaryLuma
        ? lumaSample * (1 - colBlend) + secondarySample * colBlend
        : lumaSample
      const tone = (isLight ? 1 - mixed : mixed) * aperture
      const halfW = (0.08 + tone * 0.88) * halfPitch
      const cov = Math.max(0, Math.min(1, halfW - distFromCenter + 0.5))

      const monoR = bgR + dR * cov
      const monoG = bgG + dG * cov
      const monoB = bgB + dB * cov

      if (colorMix <= 0.005) {
        outUint32[pixelIdx] = (255 << 24) | ((monoB | 0) << 16) | ((monoG | 0) << 8) | (monoR | 0)
        continue
      }

      const rgbIdx = pixelIdx * 3
      const slatColorWeight = Math.min(1, colorTint * (0.45 + cov * 0.55) + slatRelease * 0.65)
      const r = (monoR + ((pRgb[rgbIdx] ?? 0) - monoR) * slatColorWeight) | 0
      const g = (monoG + ((pRgb[rgbIdx + 1] ?? 0) - monoG) * slatColorWeight) | 0
      const b = (monoB + ((pRgb[rgbIdx + 2] ?? 0) - monoB) * slatColorWeight) | 0

      outUint32[pixelIdx] = (255 << 24) | (b << 16) | (g << 8) | r
    }
  }
}

function drawFenceOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  phase: number,
  colorMix: number,
  isLight: boolean
): void {
  const fenceOpacity = Math.max(0, 1 - colorMix * 1.15)

  if (fenceOpacity <= 0.02) {
    return
  }

  const fencePitch = width < 640 ? 10 : 14
  const fenceCount = Math.ceil(width / fencePitch) + 4
  const glide = (((phase * 48) % fencePitch) + fencePitch) % fencePitch
  const fencePath = new Path2D()

  for (let i = -2; i < fenceCount; i += 1) {
    const fx = i * fencePitch - glide
    const normX = Math.max(0, Math.min(1, fx / width))
    const crestY = height * (0.24 + Math.sin(normX * Math.PI * 2.4 + phase * 3.5) * 0.14)

    fencePath.moveTo(fx - 1.5, height)
    fencePath.lineTo(fx + 1.5, height)
    fencePath.lineTo(fx + 0.35, crestY)
    fencePath.lineTo(fx - 0.35, crestY)
    fencePath.closePath()
  }
  const baseAlpha = isLight ? 0.2 : 0.14

  ctx.fillStyle = isLight
    ? `rgba(30, 48, 41, ${(baseAlpha * fenceOpacity).toFixed(3)})`
    : `rgba(214, 228, 219, ${(baseAlpha * fenceOpacity).toFixed(3)})`
  ctx.fill(fencePath)
}

function renderHalftoneFrame(
  canvas: HTMLCanvasElement,
  state: HalftoneSurfaceState,
  props: WovenHalftoneProps
): void {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const { width, height, dpr } = syncCanvasSize(canvas)

  ensureBuffers(state, width, height)
  if (!state.surface || !state.primaryPhoto) {
    return
  }

  const isLight = props.mode === 'lightBg'
  const colorMix = Math.max(0, Math.min(1, props.colorReveal))
  const phase = Math.max(-1, Math.min(1, props.phase))
  const secondaryLuma = state.secondaryPhoto ? state.secondaryPhoto.luma : null

  renderHalftonePixels(state.surface, state.primaryPhoto, secondaryLuma, colorMix, phase, isLight, props)

  state.surface.ctx.putImageData(state.surface.imageData, 0, 0)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(state.surface.canvas, 0, 0, width, height)

  drawFenceOverlay(ctx, width, height, phase, colorMix, isLight)
}

export function useWovenHalftoneCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: WovenHalftoneProps
): void {
  const state: HalftoneSurfaceState = {
    primaryImg: null,
    secondaryImg: null,
    primaryPhoto: null,
    secondaryPhoto: null,
    surface: null,
  }
  let pendingRafId = 0
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null
  let isInViewport = true

  function drawFrame(): void {
    pendingRafId = 0
    if (!isInViewport || props.colorReveal >= 1 || !canvasRef.value || !state.primaryImg) {
      return
    }
    renderHalftoneFrame(canvasRef.value, state, props)
  }

  function scheduleDraw(): void {
    if (!isInViewport || pendingRafId !== 0) {
      return
    }
    pendingRafId = requestAnimationFrame(drawFrame)
  }

  async function reloadSources(): Promise<void> {
    const [pImg, sImg] = await Promise.all([
      loadCanvasImage(props.imageSrc),
      props.secondaryImageSrc ? loadCanvasImage(props.secondaryImageSrc) : Promise.resolve(null),
    ])

    state.primaryImg = pImg
    state.secondaryImg = sImg
    state.primaryPhoto = null
    state.secondaryPhoto = null
    state.surface = null
    scheduleDraw()
  }

  watch(
    () => [props.imageSrc, props.secondaryImageSrc],
    () => void reloadSources()
  )

  watch(
    () => [props.blend, props.phase, props.reveal, props.colorReveal, props.mode, props.slatPitch],
    () => scheduleDraw()
  )

  onMounted(() => {
    void reloadSources()
    if (canvasRef.value) {
      resizeObserver = new ResizeObserver(() => scheduleDraw())
      resizeObserver.observe(canvasRef.value)

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = Boolean(entries[0]?.isIntersecting)
          if (isInViewport) {
            scheduleDraw()
          }
        },
        { rootMargin: '120px' }
      )
      intersectionObserver.observe(canvasRef.value)
    }
  })

  onUnmounted(() => {
    cancelAnimationFrame(pendingRafId)
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
  })
}
