/**
 * 高山霧林與柔和遠山過渡帶純 Canvas 2D 繪製輔助模組。
 */

export type RgbTuple = [number, number, number]

export function parseHexRgb(hex: string): RgbTuple {
  const clean = hex.replace('#', '')

  if (clean.length !== 6) {
    return [30, 43, 38]
  }

  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

export function rgbaOf(rgb: RgbTuple, alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`
}

function hashSeed(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453

  return x - Math.floor(x)
}

function drawSoftCloudPuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  colorRgb: RgbTuple,
  alpha: number
): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / Math.max(1, rx))
  const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx)

  grad.addColorStop(0, rgbaOf(colorRgb, alpha))
  grad.addColorStop(0.55, rgbaOf(colorRgb, alpha * 0.45))
  grad.addColorStop(1, rgbaOf(colorRgb, 0))
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function drawUpperClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cloudRgb: RgbTuple,
  baseAlpha: number,
  drift: number
): void {
  const wrapW = width + 420

  for (let i = 0; i < 9; i += 1) {
    const rawX = i * (wrapW / 9) + hashSeed(i + 41) * 90 + drift * (0.35 + (i % 3) * 0.14)
    const cx = ((rawX % wrapW) + wrapW) % wrapW - 210
    const cy = height * (0.16 + hashSeed(i + 73) * 0.24)
    const rx = 110 + hashSeed(i + 97) * 140
    const ry = 22 + hashSeed(i + 113) * 26

    drawSoftCloudPuff(ctx, cx, cy, rx, ry, cloudRgb, baseAlpha * (0.7 + hashSeed(i + 29) * 0.45))
  }
}

export function drawValleyMistBand(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mistRgb: RgbTuple,
  centerYFraction: number,
  alpha: number,
  drift: number,
  seedBase: number
): void {
  const wrapW = width + 360

  for (let i = 0; i < 8; i += 1) {
    const rawX = i * (wrapW / 8) - drift * 0.42 + hashSeed(seedBase + i) * 80
    const cx = ((rawX % wrapW) + wrapW) % wrapW - 180
    const cy = height * (centerYFraction + (hashSeed(seedBase + i * 3) - 0.5) * 0.08)
    const rx = 150 + hashSeed(seedBase + i * 5) * 160
    const ry = 28 + hashSeed(seedBase + i * 7) * 26

    drawSoftCloudPuff(ctx, cx, cy, rx, ry, mistRgb, alpha)
  }
}

function addOrganicConiferToPath(
  path: Path2D,
  cx: number,
  baseY: number,
  treeH: number,
  seed: number
): void {
  const crownW = treeH * (0.28 + hashSeed(seed + 1) * 0.14)
  const tipY = baseY - treeH
  const tiers = 5 + Math.floor(hashSeed(seed + 2) * 3)

  path.moveTo(cx, tipY)
  for (let i = 1; i <= tiers; i += 1) {
    const t = i / tiers
    const asym = 0.84 + hashSeed(seed + i * 7) * 0.34
    const outerX = cx + crownW * Math.pow(t, 0.92) * asym
    const outerY = tipY + treeH * (t * 0.88 + 0.04)
    const innerX = cx + crownW * Math.pow(t, 0.95) * (0.34 + hashSeed(seed + i * 11) * 0.16)
    const innerY = outerY - treeH * 0.035

    path.lineTo(outerX, outerY)
    if (i < tiers) {
      path.lineTo(innerX, innerY)
    }
  }

  path.lineTo(cx + crownW * 0.28, baseY + 6)
  path.lineTo(cx - crownW * 0.28, baseY + 6)

  for (let i = tiers; i >= 1; i -= 1) {
    const t = i / tiers
    const asym = 0.84 + hashSeed(seed + i * 13 + 3) * 0.34
    const outerX = cx - crownW * Math.pow(t, 0.92) * asym
    const outerY = tipY + treeH * (t * 0.88 + 0.04)
    const innerX = cx - crownW * Math.pow(t, 0.95) * (0.34 + hashSeed(seed + i * 17) * 0.16)
    const innerY = outerY - treeH * 0.035

    if (i < tiers) {
      path.lineTo(innerX, innerY)
    }
    path.lineTo(outerX, outerY)
  }
  path.closePath()
}

export function drawForestLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  colorRgb: RgbTuple,
  alpha: number,
  baseFraction: number,
  maxTreeH: number,
  spacing: number,
  parallaxOffset: number,
  seedOffset: number,
  blurPx: number
): void {
  const path = new Path2D()

  path.moveTo(-10, height + 4)
  for (let x = -10; x <= width + 20; x += 24) {
    const normX = (x + parallaxOffset * 0.6) / Math.max(1, width)
    const hillY =
      height * baseFraction +
      Math.sin(normX * Math.PI * 2.1 + seedOffset) * height * 0.08 +
      Math.cos(normX * Math.PI * 4.3 - seedOffset * 0.7) * height * 0.035

    path.lineTo(x, hillY)
  }
  path.lineTo(width + 20, height + 4)
  path.closePath()

  const wrapWidth = width + spacing * 6
  const treeCount = Math.ceil(wrapWidth / spacing)

  for (let i = 0; i < treeCount; i += 1) {
    const seed = seedOffset * 100 + i
    const jitter = (hashSeed(seed + 5) - 0.5) * spacing * 0.72
    const rawX = i * spacing + jitter - parallaxOffset
    const cx = ((rawX % wrapWidth) + wrapWidth) % wrapWidth - spacing * 3
    const normX = cx / Math.max(1, width)

    const groveDensity = 0.55 + 0.45 * Math.sin(normX * Math.PI * 3.2 + seedOffset)

    if (hashSeed(seed + 19) > groveDensity + 0.28) {
      continue
    }

    const hillY =
      height * baseFraction +
      Math.sin((normX + (parallaxOffset * 0.6) / Math.max(1, width)) * Math.PI * 2.1 + seedOffset) *
        height *
        0.08 +
      Math.cos(normX * Math.PI * 4.3 - seedOffset * 0.7) * height * 0.035

    const treeH = maxTreeH * (0.48 + hashSeed(seed + 23) * 0.56)

    addOrganicConiferToPath(path, cx, hillY + 12, treeH, seed)
  }

  ctx.save()
  ctx.filter = `blur(${blurPx}px)`
  ctx.fillStyle = rgbaOf(colorRgb, alpha)
  ctx.fill(path)
  ctx.restore()
}

function quinticNoise1D(x: number, seed: number): number {
  const xi = Math.floor(x)
  const xf = x - xi
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10)
  const a = hashSeed(xi + seed * 41.7)
  const b = hashSeed(xi + 1 + seed * 41.7)

  return a + (b - a) * u
}

function sampleSilkyMountainRidge(xNorm: number, seed: number): number {
  const broad = quinticNoise1D(xNorm * 2.1 + 1.4, seed)
  const shoulder = quinticNoise1D(xNorm * 4.2 + 5.8, seed + 13)
  const contour = quinticNoise1D(xNorm * 8.4 + 2.9, seed + 29)
  const gentleWave = 0.5 + 0.5 * Math.sin(xNorm * Math.PI * 1.8 + seed * 1.1)
  const combined = broad * 0.44 + shoulder * 0.28 + gentleWave * 0.18 + contour * 0.1

  return Math.pow(Math.max(0, combined), 1.25)
}

export function drawMistyMountainLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  crestRgb: RgbTuple,
  baseRgb: RgbTuple,
  crestAlpha: number,
  baseAlpha: number,
  baseFraction: number,
  peakAmplitude: number,
  parallaxOffset: number,
  seedOffset: number,
  blurPx: number
): void {
  const path = new Path2D()
  let minY = height

  path.moveTo(-24, height + 12)
  for (let x = -24; x <= width + 24; x += 6) {
    const sample = (x + parallaxOffset) / Math.max(460, width)
    const elevation = sampleSilkyMountainRidge(sample, seedOffset) * peakAmplitude
    const y = height * baseFraction - elevation

    if (y < minY) {
      minY = y
    }
    path.lineTo(x, y)
  }
  path.lineTo(width + 24, height + 12)
  path.closePath()

  ctx.save()
  ctx.filter = `blur(${blurPx}px)`
  const fillGrad = ctx.createLinearGradient(0, Math.max(0, minY - 6), 0, height)

  fillGrad.addColorStop(0, rgbaOf(crestRgb, crestAlpha))
  fillGrad.addColorStop(0.58, rgbaOf(baseRgb, (crestAlpha + baseAlpha) * 0.52))
  fillGrad.addColorStop(1, rgbaOf(baseRgb, baseAlpha))
  ctx.fillStyle = fillGrad
  ctx.fill(path)
  ctx.restore()
}
