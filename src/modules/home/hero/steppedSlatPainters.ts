/**
 * Sondaven 靈感高解析階梯木柵剪影與像素飛鳥純 Canvas 2D 繪製模組。
 * 以俐落深松青墨（#1E2D27）垂直階梯條構成前景雲層、山坡松林與斜向飛鳥群，
 * 在透明畫布上直接疊壓中景建築畫框，形成真實三層深度夾心效果。
 */

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0))

  return t * t * (3 - 2 * t)
}

function hash1D(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453

  return x - Math.floor(x)
}

function drawQuantizedSlatBar(
  path: Path2D,
  x: number,
  yTop: number,
  yBottom: number,
  pitch: number,
  density: number,
  isHanging: boolean,
  seed: number
): void {
  const len = yBottom - yTop

  if (len <= 4) {
    return
  }

  const stemW = Math.max(1.2, pitch * (0.18 + density * 0.22))
  const blockW = Math.min(pitch * 0.94, pitch * (0.52 + density * 0.36))
  const quantStep = Math.max(9, Math.round(pitch * 1.8))

  path.rect(x - stemW * 0.5, yTop, stemW, len)

  const solidFrac = 0.22 + density * 0.34
  const solidLen = Math.floor((len * solidFrac) / quantStep) * quantStep

  if (solidLen > 4) {
    const sy = isHanging ? yTop : yBottom - solidLen

    path.rect(x - blockW * 0.5, sy, blockW, solidLen)
  }

  const notchY = isHanging
    ? yBottom - quantStep * (0.55 + hash1D(seed + 13) * 0.75)
    : yTop + quantStep * (0.28 + hash1D(seed + 17) * 0.85)
  const notchH = Math.max(4, Math.min(len * 0.2, quantStep * (0.45 + hash1D(seed + 29) * 0.55)))

  if (notchY >= yTop && notchY + notchH <= yBottom) {
    path.rect(x - blockW * 0.4, notchY, blockW * 0.8, notchH)
  }
}

export function drawSteppedHangingClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  inkColor: string
): void {
  const enter = smoothstep(0.24, 0.58, progress)
  const exit = 1 - smoothstep(0.68, 0.86, progress)
  const intensity = enter * exit

  if (intensity <= 0.01) {
    return
  }

  const pitch = width < 640 ? 6 : 8
  const driftX = (progress - 0.35) * width * 0.24
  const path = new Path2D()

  for (let x = -pitch; x <= width + pitch; x += pitch) {
    const col = Math.round(x / pitch)
    const nx = (x + driftX) / Math.max(1, width)

    // 柔和不封頂的高斯雲帶（保留右上方主體與左方薄雲，絕無平切矩形邊）
    const rightLobe = Math.exp(-((nx - 0.82) ** 2) * 11.0) * 0.72
    const centerLobe = Math.exp(-((nx - 0.58) ** 2) * 20.0) * 0.46
    const leftWisp = Math.exp(-((nx - 0.22) ** 2) * 18.0) * 0.36 * smoothstep(0.42, 0.65, progress)
    const raw = rightLobe + centerLobe + leftWisp
    const envelope = (raw / (1 + raw * 0.35)) * (0.86 + hash1D(col * 3 + 7) * 0.22)

    if (envelope < 0.07) {
      continue
    }
    const barDepth = envelope * height * (0.44 * intensity)

    drawQuantizedSlatBar(path, x, 0, barDepth, pitch, envelope, true, col)
  }

  ctx.fillStyle = inkColor
  ctx.fill(path)
}

export function drawSteppedAlpineHorizon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  inkColor: string
): void {
  const enter = smoothstep(0.26, 0.64, progress)
  const exit = 1 - smoothstep(0.72, 0.9, progress)
  const rise = enter * exit

  if (rise <= 0.01) {
    return
  }

  const pitch = width < 640 ? 6 : 8
  const path = new Path2D()

  for (let x = -pitch; x <= width + pitch; x += pitch) {
    const col = Math.round(x / pitch)
    const nx = x / Math.max(1, width)

    // 自然起伏的左下山丘、中央緩坡與右側漸高松冠（使用軟壓縮確保輪廓流暢不平切）
    const leftHill = Math.exp(-((nx - 0.13) ** 2) * 18.0) * 0.68
    const midSlope = Math.exp(-((nx - 0.38) ** 2) * 14.0) * 0.36
    const twinDomeA = Math.exp(-((nx - 0.61) ** 2) * 320.0) * 0.34
    const twinDomeB = Math.exp(-((nx - 0.68) ** 2) * 320.0) * 0.32
    const rightRidge = Math.exp(-((nx - 0.96) ** 2) * 16.0) * 0.78
    const spireMod = nx > 0.8 ? Math.sin(nx * Math.PI * 18) * 0.08 : 0

    const sum = Math.max(0, leftHill + midSlope + twinDomeA + twinDomeB + rightRidge + spireMod)
    const curvedH = (sum / (1 + sum * 0.42)) * (0.88 + hash1D(col * 5 + 19) * 0.2)

    if (curvedH < 0.05) {
      continue
    }

    const barHeight = curvedH * height * (0.72 * rise)
    const yTop = height - barHeight

    drawQuantizedSlatBar(path, x, yTop, height + 4, pitch, curvedH, false, col + 500)
  }

  ctx.fillStyle = inkColor
  ctx.fill(path)
}

let birdScratchCanvas: HTMLCanvasElement | null = null
let birdScratchCtx: CanvasRenderingContext2D | null = null

function getBirdScratch(size: number): CanvasRenderingContext2D | null {
  if (!birdScratchCanvas) {
    birdScratchCanvas = document.createElement('canvas')
    birdScratchCanvas.width = size
    birdScratchCanvas.height = size
    birdScratchCtx = birdScratchCanvas.getContext('2d', { willReadFrequently: true })
  }

  return birdScratchCtx
}

function drawAnatomicalBirdSilhouette(ctx: CanvasRenderingContext2D, flap: number): void {
  // 經典寬展翼高山飛鳥剪影（大幅度上揚 ↔ 下壓展翅，flap ∈ [-1, 1]）
  const leftTipX = -31 + Math.abs(flap) * 4.5
  const leftTipY = -3 + flap * 19
  const leftWristX = -13
  const leftWristY = -10 + flap * 7

  const rightTipX = 30 - Math.abs(flap) * 4.5
  const rightTipY = -5 + flap * 18
  const rightWristX = 12
  const rightWristY = -11 + flap * 7

  ctx.beginPath()
  // 左翼尖出發 → 上緣經左腕關節滑入鳥背
  ctx.moveTo(leftTipX, leftTipY)
  ctx.quadraticCurveTo(leftWristX - 4, leftWristY - 3, leftWristX, leftWristY)
  ctx.quadraticCurveTo(-5, leftWristY + 2, -1, -2)
  // 細緻鳥首微朝右上
  ctx.quadraticCurveTo(3, -5, 6, -3)
  // 鳥背經右腕關節延展至右翼尖
  ctx.quadraticCurveTo(9, rightWristY + 2, rightWristX, rightWristY)
  ctx.quadraticCurveTo(rightWristX + 5, rightWristY - 3, rightTipX, rightTipY)
  // 右翼下緣優雅收束回胸腹
  ctx.quadraticCurveTo(rightWristX + 2, rightWristY + 5, rightWristX - 1, rightWristY + 5)
  ctx.quadraticCurveTo(6, 2, 2, 4)
  // 細長尾羽
  ctx.lineTo(-4, 8)
  ctx.lineTo(-6, 5)
  // 左翼下緣收合回左翼尖
  ctx.quadraticCurveTo(-7, 2, leftWristX + 1, leftWristY + 5)
  ctx.quadraticCurveTo(leftWristX - 3, leftWristY + 5, leftTipX, leftTipY)
  ctx.closePath()
  ctx.fill()
}

function emitColumnRuns(
  outPath: Path2D,
  pixels: Uint8ClampedArray,
  scratchSize: number,
  col: number,
  bx: number,
  by: number,
  scale: number,
  pitch: number
): void {
  const half = scratchSize * 0.5
  const barW = Math.max(1.8, pitch * 0.82)
  let runStart = -1

  for (let row = 0; row <= scratchSize; row += 1) {
    const isOpaque = row < scratchSize && (pixels[(row * scratchSize + col) * 4 + 3] ?? 0) > 110

    if (isOpaque && runStart === -1) {
      runStart = row
      continue
    }
    if (!isOpaque && runStart !== -1) {
      const runH = row - runStart

      if (runH >= 2) {
        const sx = bx + (col - half) * scale
        const sy = by + (runStart - half) * scale

        outPath.rect(Math.round(sx), Math.round(sy), Math.round(barW), Math.ceil(Math.max(barW, runH * scale)))
      }
      runStart = -1
    }
  }
}

function rasterizeBirdToSteppedSlats(
  outPath: Path2D,
  bx: number,
  by: number,
  scale: number,
  flap: number,
  pitch: number
): void {
  const scratchSize = 80
  const sCtx = getBirdScratch(scratchSize)

  if (!sCtx) {
    return
  }

  sCtx.clearRect(0, 0, scratchSize, scratchSize)
  sCtx.save()
  sCtx.translate(scratchSize * 0.5, scratchSize * 0.5)
  sCtx.rotate(-0.22)
  sCtx.fillStyle = '#000000'
  drawAnatomicalBirdSilhouette(sCtx, flap)
  sCtx.restore()

  const pixels = sCtx.getImageData(0, 0, scratchSize, scratchSize).data

  for (let col = 0; col < scratchSize; col += 2) {
    emitColumnRuns(outPath, pixels, scratchSize, col, bx, by, scale, pitch)
  }
}

export function drawSteppedPixelBirds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  inkColor: string,
  elapsedSeconds = 0
): void {
  // 0.66 → 0.99 優雅斜向飛掠的木柵量化飛鳥群（結合捲動位移與即時時間軸拍動雙翼）
  const flightT = smoothstep(0.66, 0.99, progress)

  if (flightT <= 0.005 || flightT >= 0.995) {
    return
  }

  const birds = [
    { offset: 0.0, yBase: 0.82, scale: 1.55, flapSpeed: 5.8, phase: 0.2 },
    { offset: 0.09, yBase: 0.7, scale: 1.25, flapSpeed: 6.7, phase: 1.6 },
    { offset: 0.18, yBase: 0.56, scale: 1.05, flapSpeed: 7.2, phase: 3.1 },
    { offset: 0.28, yBase: 0.43, scale: 1.45, flapSpeed: 5.5, phase: 4.5 },
    { offset: 0.38, yBase: 0.3, scale: 1.18, flapSpeed: 6.4, phase: 0.9 },
    { offset: 0.48, yBase: 0.2, scale: 0.95, flapSpeed: 7.0, phase: 2.4 },
  ]

  const path = new Path2D()
  const basePitch = width < 640 ? 2.4 : 3.2

  for (const bird of birds) {
    const localT = clamp01((flightT - bird.offset * 0.4) / 0.74)

    if (localT <= 0 || localT >= 1) {
      continue
    }

    const flap = Math.sin(elapsedSeconds * bird.flapSpeed + localT * 6.5 + bird.phase)
    const wingLiftBob = -flap * 4.5 * bird.scale
    const bx = width * (-0.06 + localT * 1.16)
    const by =
      height * (bird.yBase - localT * 0.5) +
      Math.sin(localT * Math.PI * 2 + bird.phase) * 14 +
      wingLiftBob

    rasterizeBirdToSteppedSlats(path, bx, by, bird.scale, flap, basePitch * (bird.scale / 1.2))
  }

  ctx.fillStyle = inkColor
  ctx.fill(path)
}
