/**
 * 光柵交集顯像劇場（IntersectionStage）命名常數與純計算工具。
 */

import type {
  IntersectionOpticalState,
  IntersectionSurfaceMode,
  OpticalScene,
} from './intersection.types'

export const INTERSECTION_HALF_RATIO = 0.5
export const DEFAULT_VIEWPORT_HEIGHT = 900
export const FIXED_PRECISION_FOUR = 4

export const INTERSECTION_START_VIEWPORT_RATIO = 0.65
export const INTERSECTION_FOCUS_PHASE_END = 0.22
export const INTERSECTION_FOCUS_INITIAL_OFFSET = 0.78
export const INTERSECTION_COLOR_PHASE_END = 0.56
export const INTERSECTION_COLOR_PHASE_SPAN = 0.34
export const INTERSECTION_DWELL_PHASE_MAX = 0.45
export const INTERSECTION_DWELL_PHASE_SPAN = 0.44
export const INTERSECTION_DWELL_SCALE_GAIN = 0.035
export const INTERSECTION_MAX_PHASE_ABS = 0.85
export const INTERSECTION_SLAT_FADE_START = 0.62
export const INTERSECTION_SLAT_FADE_SPAN = 0.38
export const INTERSECTION_EARLY_BLEND_GAIN = 2.2
export const INTERSECTION_EARLY_BLEND_MAX = 0.65
export const INTERSECTION_POINTER_PHASE_SPAN = 1.7
export const INTERSECTION_CROSSHAIR_BASE_PERCENT = 50
export const INTERSECTION_CROSSHAIR_PHASE_SPAN = 45
export const INTERSECTION_CROSSHAIR_MAX_OPACITY = 0.75

export const OPTICAL_SCENES: readonly [OpticalScene, ...OpticalScene[]] = [
  {
    id: 'ridge',
    code: '01',
    labelKey: 'intersection.scenes.ridge',
    image: '/images/alpine-peaks-forest.jpg',
    secondaryImage: '/images/hero-sanctuary.jpg',
  },
  {
    id: 'pavilion',
    code: '02',
    labelKey: 'intersection.scenes.pavilion',
    image: '/images/stay-cloud-pavilion.jpg',
    secondaryImage: '/images/stay-ridge-villa.jpg',
  },
  {
    id: 'thermal',
    code: '03',
    labelKey: 'intersection.scenes.thermal',
    image: '/images/exp-thermal-bath.jpg',
    secondaryImage: '/images/stay-forest-loft.jpg',
  },
  {
    id: 'winter',
    code: '04',
    labelKey: 'intersection.scenes.winter',
    image: '/images/season-winter-ridge.jpg',
    secondaryImage: '/images/exp-alpine-dining.jpg',
  },
]

export function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function computeIntersectionScrollProgress(element: HTMLElement | null): number | null {
  if (!element) {
    return null
  }
  const rect = element.getBoundingClientRect()
  const viewportH = window.innerHeight || DEFAULT_VIEWPORT_HEIGHT
  const startTop = viewportH * INTERSECTION_START_VIEWPORT_RATIO
  const endTop = viewportH - rect.height
  const travel = Math.max(1, startTop - endTop)

  return clampUnit((startTop - rect.top) / travel)
}

function computeScrollDrivenPhase(scrollProgress: number): number {
  if (scrollProgress <= INTERSECTION_FOCUS_PHASE_END) {
    const ratio = scrollProgress / INTERSECTION_FOCUS_PHASE_END - 1

    return Number((ratio * INTERSECTION_FOCUS_INITIAL_OFFSET).toFixed(2))
  }
  if (scrollProgress <= INTERSECTION_COLOR_PHASE_END) {
    const ratio =
      (scrollProgress - INTERSECTION_FOCUS_PHASE_END) / INTERSECTION_COLOR_PHASE_SPAN

    return Number((ratio * INTERSECTION_DWELL_PHASE_MAX).toFixed(2))
  }

  return INTERSECTION_DWELL_PHASE_MAX
}

function computeColorReveal(scrollProgress: number, manualPhase: number | null): number {
  if (manualPhase !== null) {
    return Number(clampUnit(manualPhase / INTERSECTION_MAX_PHASE_ABS).toFixed(2))
  }
  const revealProgress =
    (scrollProgress - INTERSECTION_FOCUS_PHASE_END) / INTERSECTION_COLOR_PHASE_SPAN

  return Number(clampUnit(revealProgress).toFixed(2))
}

function computeDwellScale(scrollProgress: number, manualPhase: number | null): number {
  if (manualPhase !== null || scrollProgress <= INTERSECTION_COLOR_PHASE_END) {
    return 1
  }
  const dwellProgress =
    (scrollProgress - INTERSECTION_COLOR_PHASE_END) / INTERSECTION_DWELL_PHASE_SPAN

  return Number(
    (1 + Math.min(1, dwellProgress) * INTERSECTION_DWELL_SCALE_GAIN).toFixed(FIXED_PRECISION_FOUR)
  )
}

function computeSlatLayerOpacity(colorReveal: number): number {
  if (colorReveal <= INTERSECTION_SLAT_FADE_START) {
    return 1
  }
  const remaining =
    1 - (colorReveal - INTERSECTION_SLAT_FADE_START) / INTERSECTION_SLAT_FADE_SPAN

  return Number(Math.max(0, remaining).toFixed(2))
}

function computeBlendAmount(scrollProgress: number, manualPhase: number | null): number {
  if (manualPhase !== null) {
    return manualPhase < 0 ? Math.min(1, Math.abs(manualPhase) * INTERSECTION_MAX_PHASE_ABS) : 0
  }
  const earlyOverlap = Math.max(
    0,
    (INTERSECTION_FOCUS_PHASE_END - scrollProgress) * INTERSECTION_EARLY_BLEND_GAIN
  )

  return Number(Math.min(INTERSECTION_EARLY_BLEND_MAX, earlyOverlap).toFixed(2))
}

export function computeIntersectionOpticalState(
  scrollProgress: number,
  manualPhase: number | null
): IntersectionOpticalState {
  const effectivePhase = manualPhase !== null ? manualPhase : computeScrollDrivenPhase(scrollProgress)
  const colorReveal = computeColorReveal(scrollProgress, manualPhase)
  const dwellScale = computeDwellScale(scrollProgress, manualPhase)
  const slatLayerOpacity = computeSlatLayerOpacity(colorReveal)
  const blendAmount = computeBlendAmount(scrollProgress, manualPhase)
  const focusPercent = Math.round(
    (1 - Math.min(1, Math.abs(effectivePhase) / INTERSECTION_MAX_PHASE_ABS)) * 100
  )

  return {
    effectivePhase,
    colorReveal,
    dwellScale,
    slatLayerOpacity,
    blendAmount,
    focusPercent,
    scrollPercent: Math.round(scrollProgress * 100),
    colorPercent: Math.round(colorReveal * 100),
    crosshairLeftPercent:
      INTERSECTION_CROSSHAIR_BASE_PERCENT + effectivePhase * INTERSECTION_CROSSHAIR_PHASE_SPAN,
    crosshairOpacity: Math.max(0, INTERSECTION_CROSSHAIR_MAX_OPACITY * (1 - colorReveal)),
  }
}

export function resolveTabClass(surfaceMode: IntersectionSurfaceMode, isActive: boolean): string {
  if (surfaceMode === 'lightBg') {
    return isActive
      ? 'border-ink bg-ink text-ivory'
      : 'border-ink/20 bg-white/40 text-inkMuted hover:border-ink/60 hover:text-ink'
  }

  return isActive
    ? 'border-ivory bg-ivory text-obsidian'
    : 'border-ivory/25 text-stone hover:border-ivory/60 hover:text-ivory'
}
