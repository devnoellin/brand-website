/**
 * 白晝建築浮雕 3D 群山幾何高度場、投影與晨光法線明暗純函式模組。
 */

export const GRID_X = 56
export const GRID_Z = 44
export const SPAN_X = 6.8
export const SPAN_Z = 5.2

// 柔和晨光方向向量（已正規化：左上方 48° 溫煦暖陽）
const SUN_X = -0.58
const SUN_Y = 0.72
const SUN_Z = 0.38

export interface SummitBeacon {
  x: number
  z: number
  label: string
  elevation: string
  isPrimary?: boolean
}

export interface ProjectedVertex {
  sx: number
  sy: number
  depth: number
  y: number
  wx: number
  wz: number
}

export interface RenderQuad {
  p00: ProjectedVertex
  p10: ProjectedVertex
  p11: ProjectedVertex
  p01: ProjectedVertex
  avgDepth: number
  avgHeight: number
  sunDot: number
  radialMask: number
}

export interface MountainGeometryPools {
  heightField: Float32Array
  verticesPool: ProjectedVertex[]
  quadsPool: RenderQuad[]
}

export function computePeakHeight(x: number, z: number): number {
  const mainPeak = 1.32 * Math.exp(-((x - 0.12) ** 2 * 1.12 + (z + 0.12) ** 2 * 1.18))
  const eastPeak = 1.1 * Math.exp(-((x - 1.85) ** 2 * 1.02 + (z - 0.58) ** 2 * 1.08))
  const westPeak = 1.04 * Math.exp(-((x + 1.82) ** 2 * 1.02 + (z + 0.55) ** 2 * 1.08))
  const northPeak = 0.94 * Math.exp(-((x + 0.55) ** 2 * 1.15 + (z - 1.38) ** 2 * 1.22))
  const southRidge = 0.74 * Math.exp(-((x - 1.05) ** 2 * 1.08 + (z + 1.32) ** 2 * 1.16))

  const ridgeA = (1 - Math.abs(Math.sin(x * 1.85 + z * 1.28))) * 0.25
  const ridgeB = (1 - Math.abs(Math.cos(x * 3.3 - z * 2.6))) * 0.11
  const microCrest = Math.sin(x * 5.0 + z * 4.2) * 0.03

  const radial = Math.hypot(x / (SPAN_X * 0.54), z / (SPAN_Z * 0.54))
  const radialFade = Math.max(0, 1 - radial ** 2.35)

  return Math.max(
    0,
    (mainPeak + eastPeak + westPeak + northPeak + southRidge + ridgeA + ridgeB + microCrest) *
      radialFade
  )
}

export function createMountainGeometryPools(): MountainGeometryPools {
  const heightField = new Float32Array(GRID_X * GRID_Z)
  const verticesPool: ProjectedVertex[] = new Array(GRID_X * GRID_Z)

  for (let iz = 0; iz < GRID_Z; iz += 1) {
    const z = (iz / (GRID_Z - 1) - 0.5) * SPAN_Z

    for (let ix = 0; ix < GRID_X; ix += 1) {
      const x = (ix / (GRID_X - 1) - 0.5) * SPAN_X
      const idx = iz * GRID_X + ix
      const y = computePeakHeight(x, z)

      heightField[idx] = y
      verticesPool[idx] = { sx: 0, sy: 0, depth: 0, y, wx: x, wz: z }
    }
  }

  const quadsPool: RenderQuad[] = []

  for (let iz = 0; iz < GRID_Z - 1; iz += 1) {
    for (let ix = 0; ix < GRID_X - 1; ix += 1) {
      const p00 = verticesPool[iz * GRID_X + ix]
      const p10 = verticesPool[iz * GRID_X + ix + 1]
      const p11 = verticesPool[(iz + 1) * GRID_X + ix + 1]
      const p01 = verticesPool[(iz + 1) * GRID_X + ix]

      if (!p00 || !p10 || !p11 || !p01) {
        continue
      }
      const cx = (p00.wx + p10.wx + p11.wx + p01.wx) * 0.25
      const cz = (p00.wz + p10.wz + p11.wz + p01.wz) * 0.25
      const radial = Math.hypot(cx / (SPAN_X * 0.48), cz / (SPAN_Z * 0.48))
      const radialMask = Math.max(0, Math.min(1, 1 - radial ** 2.2))

      quadsPool.push({
        p00,
        p10,
        p11,
        p01,
        avgDepth: 0,
        avgHeight: 0,
        sunDot: 0.5,
        radialMask,
      })
    }
  }

  return { heightField, verticesPool, quadsPool }
}

export function projectInto(
  out: ProjectedVertex,
  x: number,
  y: number,
  z: number,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  halfW: number,
  baseY: number,
  fovScale: number
): void {
  const rx = x * cosY - z * sinY
  const rz1 = x * sinY + z * cosY
  const centeredY = y - 0.5
  const ry = centeredY * cosP + rz1 * sinP
  const rz = -centeredY * sinP + rz1 * cosP
  const perspective = fovScale / Math.max(1.2, 6.55 + rz)

  out.sx = halfW + rx * perspective
  out.sy = baseY - ry * perspective
  out.depth = rz
  out.y = y
}

export function computeFacetSunDot(q: RenderQuad, cosY: number, sinY: number): number {
  const ux = q.p10.wx - q.p00.wx
  const uy = q.p10.y - q.p00.y
  const uz = q.p10.wz - q.p00.wz

  const vx = q.p01.wx - q.p00.wx
  const vy = q.p01.y - q.p00.y
  const vz = q.p01.wz - q.p00.wz

  let nx = uy * vz - uz * vy
  let ny = uz * vx - ux * vz
  let nz = ux * vy - uy * vx

  if (ny < 0) {
    nx = -nx
    ny = -ny
    nz = -nz
  }

  const rnx = nx * cosY - nz * sinY
  const rnz = nx * sinY + nz * cosY
  const len = Math.hypot(rnx, ny, rnz) || 1

  const dot = (rnx * SUN_X + ny * SUN_Y + rnz * SUN_Z) / len

  return Math.max(0, Math.min(1, dot * 0.72 + 0.36))
}

export function resolveDaylightFill(
  avgHeight: number,
  sunDot: number,
  radialMask: number
): string {
  const snowBoost = Math.max(0, (avgHeight - 0.72) * 1.15)
  const r = Math.min(248, Math.round(202 + sunDot * 36 + snowBoost * 16))
  const g = Math.min(252, Math.round(214 + sunDot * 34 + snowBoost * 14))
  const b = Math.min(249, Math.round(208 + sunDot * 34 + snowBoost * 16))
  const alpha = Math.min(0.46, (0.12 + avgHeight * 0.24) * radialMask)

  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

export function resolveDaylightStroke(
  avgDepth: number,
  avgHeight: number,
  radialMask: number
): string {
  const depthFade = Math.max(0.24, Math.min(1, 1 - (avgDepth + 2.3) / 6.2)) * radialMask

  if (avgHeight > 0.95) {
    return `rgba(24, 44, 36, ${(depthFade * 0.58).toFixed(2)})`
  }
  if (avgHeight > 0.36) {
    return `rgba(42, 68, 56, ${(depthFade * 0.42).toFixed(2)})`
  }

  return `rgba(68, 96, 84, ${(depthFade * 0.26).toFixed(2)})`
}
