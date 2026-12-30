import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import {
  computeFacetSunDot,
  computePeakHeight,
  createMountainGeometryPools,
  GRID_X,
  GRID_Z,
  projectInto,
  resolveDaylightFill,
  resolveDaylightStroke,
  SPAN_X,
  SPAN_Z,
  type MountainGeometryPools,
  type ProjectedVertex,
  type SummitBeacon,
} from './alpine3dGeometry'

/**
 * 白晝建築浮雕 3D 群山畫布（Lambertian 晨光法線明暗 + 細緻等高線網格 + 預配置緩衝零 GC + 自動休眠）
 */
export interface Alpine3DMountainProps {
  scrollProgress: number
  dragYawOffset: number
  dragPitchOffset: number
  beacons: SummitBeacon[]
}

function drawBeacons(
  ctx: CanvasRenderingContext2D,
  beacons: SummitBeacon[],
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  halfW: number,
  baseY: number,
  fovScale: number
): void {
  const baseTemp: ProjectedVertex = { sx: 0, sy: 0, depth: 0, y: 0, wx: 0, wz: 0 }
  const tipTemp: ProjectedVertex = { sx: 0, sy: 0, depth: 0, y: 0, wx: 0, wz: 0 }
  const projectedBeacons = beacons
    .map((beacon) => {
      const baseH = computePeakHeight(beacon.x, beacon.z)

      projectInto(baseTemp, beacon.x, baseH, beacon.z, cosY, sinY, cosP, sinP, halfW, baseY, fovScale)
      const basePt = { ...baseTemp }

      projectInto(
        tipTemp,
        beacon.x,
        baseH + 0.5,
        beacon.z,
        cosY,
        sinY,
        cosP,
        sinP,
        halfW,
        baseY,
        fovScale
      )

      return { beacon, basePt, tipPt: { ...tipTemp } }
    })
    .sort((a, b) => b.basePt.depth - a.basePt.depth)

  const placedLabels: Array<{ x: number; y: number }> = []

  for (const item of projectedBeacons) {
    const alpha = Math.max(0.62, Math.min(1, 1 - (item.basePt.depth + 1.6) / 6.0))
    let labelY = item.tipPt.sy

    for (const prev of placedLabels) {
      if (Math.abs(item.tipPt.sx - prev.x) < 105 && Math.abs(labelY - prev.y) < 30) {
        labelY = prev.y - 32
      }
    }
    placedLabels.push({ x: item.tipPt.sx, y: labelY })

    ctx.strokeStyle = item.beacon.isPrimary
      ? `rgba(26, 42, 36, ${alpha.toFixed(2)})`
      : `rgba(64, 92, 78, ${alpha.toFixed(2)})`
    ctx.lineWidth = 1.15
    ctx.beginPath()
    ctx.moveTo(item.basePt.sx, item.basePt.sy)
    ctx.lineTo(item.tipPt.sx, labelY)
    ctx.stroke()

    ctx.fillStyle = item.beacon.isPrimary ? '#1E2D27' : '#4C6B5C'
    ctx.beginPath()
    ctx.arc(item.tipPt.sx, labelY, item.beacon.isPrimary ? 4 : 3, 0, Math.PI * 2)
    ctx.fill()

    ctx.font = '600 11px "Plus Jakarta Sans", "Noto Sans TC", sans-serif'
    ctx.fillStyle = `rgba(22, 34, 29, ${alpha.toFixed(2)})`
    ctx.fillText(item.beacon.label, item.tipPt.sx + 10, labelY - 1)
    ctx.font = '500 10px "JetBrains Mono", monospace'
    ctx.fillStyle = `rgba(60, 88, 74, ${alpha.toFixed(2)})`
    ctx.fillText(item.beacon.elevation, item.tipPt.sx + 10, labelY + 13)
  }
}

function syncCanvasDimensions(
  canvas: HTMLCanvasElement
): { width: number; height: number; dpr: number } {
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

function projectAndDrawTerrain(
  ctx: CanvasRenderingContext2D,
  activePools: MountainGeometryPools,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  halfW: number,
  baseY: number,
  fovScale: number
): void {
  const { heightField, verticesPool, quadsPool } = activePools

  for (let iz = 0; iz < GRID_Z; iz += 1) {
    const z = (iz / (GRID_Z - 1) - 0.5) * SPAN_Z

    for (let ix = 0; ix < GRID_X; ix += 1) {
      const x = (ix / (GRID_X - 1) - 0.5) * SPAN_X
      const idx = iz * GRID_X + ix
      const vertex = verticesPool[idx]

      if (!vertex) {
        continue
      }

      projectInto(
        vertex,
        x,
        heightField[idx] ?? 0,
        z,
        cosY,
        sinY,
        cosP,
        sinP,
        halfW,
        baseY,
        fovScale
      )
    }
  }

  for (const q of quadsPool) {
    q.avgDepth = (q.p00.depth + q.p10.depth + q.p11.depth + q.p01.depth) * 0.25
    q.avgHeight = (q.p00.y + q.p10.y + q.p11.y + q.p01.y) * 0.25
    q.sunDot = computeFacetSunDot(q, cosY, sinY)
  }
  quadsPool.sort((a, b) => b.avgDepth - a.avgDepth)

  for (const q of quadsPool) {
    if (q.radialMask < 0.03) {
      continue
    }
    ctx.beginPath()
    ctx.moveTo(q.p00.sx, q.p00.sy)
    ctx.lineTo(q.p10.sx, q.p10.sy)
    ctx.lineTo(q.p11.sx, q.p11.sy)
    ctx.lineTo(q.p01.sx, q.p01.sy)
    ctx.closePath()
    ctx.fillStyle = resolveDaylightFill(q.avgHeight, q.sunDot, q.radialMask)
    ctx.fill()
    ctx.strokeStyle = resolveDaylightStroke(q.avgDepth, q.avgHeight, q.radialMask)
    ctx.lineWidth = q.avgHeight > 0.88 ? 0.9 : 0.6
    ctx.stroke()
  }
}

interface CameraAnglesState {
  smoothYaw: number
  smoothPitch: number
}

function stepCameraAngles(state: CameraAnglesState, props: Alpine3DMountainProps): boolean {
  const targetYaw = -0.62 + props.scrollProgress * 2.35 + props.dragYawOffset
  const targetPitch = Math.max(
    0.26,
    Math.min(0.84, 0.47 - props.scrollProgress * 0.1 + props.dragPitchOffset)
  )
  const deltaYaw = targetYaw - state.smoothYaw
  const deltaPitch = targetPitch - state.smoothPitch
  const isConverging = Math.abs(deltaYaw) > 0.0012 || Math.abs(deltaPitch) > 0.0012

  if (isConverging) {
    state.smoothYaw += deltaYaw * 0.18
    state.smoothPitch += deltaPitch * 0.18
  } else {
    state.smoothYaw = targetYaw
    state.smoothPitch = targetPitch
  }

  return isConverging
}

function renderMountainFrame(
  canvas: HTMLCanvasElement,
  pools: MountainGeometryPools,
  cameraState: CameraAnglesState,
  props: Alpine3DMountainProps
): boolean {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return false
  }

  const { width, height, dpr } = syncCanvasDimensions(canvas)

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const isConverging = stepCameraAngles(cameraState, props)
  const cosY = Math.cos(cameraState.smoothYaw)
  const sinY = Math.sin(cameraState.smoothYaw)
  const cosP = Math.cos(cameraState.smoothPitch)
  const sinP = Math.sin(cameraState.smoothPitch)
  const halfW = width * 0.5
  const baseY = height * 0.65
  const fovScale = Math.min(width, height) * 1.66

  projectAndDrawTerrain(ctx, pools, cosY, sinY, cosP, sinP, halfW, baseY, fovScale)
  drawBeacons(ctx, props.beacons, cosY, sinY, cosP, sinP, halfW, baseY, fovScale)

  return isConverging
}

export function useAlpine3DMountainCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: Alpine3DMountainProps
): void {
  const cameraState: CameraAnglesState = { smoothYaw: -0.62, smoothPitch: 0.45 }
  let pools: MountainGeometryPools | null = null
  let rafId = 0
  let resizeObserver: ResizeObserver | null = null
  let intersectionObserver: IntersectionObserver | null = null
  let isInViewport = true

  function stepLoop(): void {
    rafId = 0
    if (!canvasRef.value || !pools || !isInViewport) {
      return
    }
    const needsMoreFrames = renderMountainFrame(canvasRef.value, pools, cameraState, props)

    if (needsMoreFrames && isInViewport) {
      rafId = requestAnimationFrame(stepLoop)
    }
  }

  function wakeLoop(): void {
    if (!isInViewport || rafId !== 0) {
      return
    }
    rafId = requestAnimationFrame(stepLoop)
  }

  watch(
    () => [props.scrollProgress, props.dragYawOffset, props.dragPitchOffset],
    () => wakeLoop()
  )

  onMounted(() => {
    pools = createMountainGeometryPools()
    if (canvasRef.value) {
      resizeObserver = new ResizeObserver(() => wakeLoop())
      resizeObserver.observe(canvasRef.value)

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = Boolean(entries[0]?.isIntersecting)
          if (isInViewport) {
            wakeLoop()
          } else if (rafId !== 0) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        },
        { rootMargin: '160px' }
      )
      intersectionObserver.observe(canvasRef.value)
    }
    wakeLoop()
  })

  onUnmounted(() => {
    cancelAnimationFrame(rafId)
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
  })
}
