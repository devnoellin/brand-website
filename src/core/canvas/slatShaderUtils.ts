/**
 * 木柵像素著色器共用工具：圖片載入、等比裁切背景畫布取樣、明度正規化與 Uint32Array 輸出緩衝配置。
 */

export interface SampledImageBuffer {
  w: number
  h: number
  luma: Float32Array
  rgb: Uint8Array
}

export interface SlatSurfaceBuffer {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  imageData: ImageData
  uint32: Uint32Array
  width: number
  height: number
}

export interface CoverSampleOptions {
  padScale?: number
  verticalAlign?: number
  insetVerticalAlign?: number
  gamma?: number
  minRange?: number
}

export function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)

      return
    }
    const img = new Image()

    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export function createSlatSurfaceBuffer(width: number, height: number): SlatSurfaceBuffer | null {
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return null
  }
  const imageData = ctx.createImageData(width, height)
  const uint32 = new Uint32Array(imageData.data.buffer)

  return { canvas, ctx, imageData, uint32, width, height }
}

function populateLumaAndRgb(
  pixels: Uint8ClampedArray,
  totalPixels: number,
  rgb: Uint8Array,
  luma: Float32Array,
  gamma: number,
  minRange: number
): void {
  let minL = 1
  let maxL = 0
  const raw = new Float32Array(totalPixels)

  for (let i = 0; i < totalPixels; i += 1) {
    const pIdx = i * 4
    const rIdx = i * 3
    const pr = pixels[pIdx] ?? 0
    const pg = pixels[pIdx + 1] ?? 0
    const pb = pixels[pIdx + 2] ?? 0

    rgb[rIdx] = pr
    rgb[rIdx + 1] = pg
    rgb[rIdx + 2] = pb

    const y = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255

    raw[i] = y
    if (y < minL) {
      minL = y
    }
    if (y > maxL) {
      maxL = y
    }
  }

  const range = Math.max(minRange, maxL - minL)

  for (let i = 0; i < totalPixels; i += 1) {
    const normalized = ((raw[i] ?? 0) - minL) / range

    luma[i] = Math.max(0, Math.min(1, Math.pow(normalized, gamma)))
  }
}

export function sampleCoverImageBuffer(
  img: HTMLImageElement,
  w: number,
  h: number,
  options: CoverSampleOptions = {}
): SampledImageBuffer {
  const {
    padScale = 1,
    verticalAlign = 0.5,
    insetVerticalAlign = 0.5,
    gamma = 0.9,
    minRange = 0.25,
  } = options

  const off = document.createElement('canvas')

  off.width = w
  off.height = h
  const ctx = off.getContext('2d', { willReadFrequently: true })
  const luma = new Float32Array(w * h)
  const rgb = new Uint8Array(w * h * 3)

  if (!ctx) {
    return { w, h, luma, rgb }
  }

  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight)
  const targetAspect = w / Math.max(1, h)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgAspect > targetAspect) {
    sw = img.naturalHeight * targetAspect
    sx = (img.naturalWidth - sw) * 0.5
  } else {
    sh = img.naturalWidth / targetAspect
    sy = (img.naturalHeight - sh) * verticalAlign
  }

  const insetW = sw / padScale
  const insetH = sh / padScale

  sx += (sw - insetW) * 0.5
  sy += (sh - insetH) * insetVerticalAlign

  ctx.drawImage(img, sx, sy, insetW, insetH, 0, 0, w, h)
  const pixels = ctx.getImageData(0, 0, w, h).data

  populateLumaAndRgb(pixels, w * h, rgb, luma, gamma, minRange)

  return { w, h, luma, rgb }
}
