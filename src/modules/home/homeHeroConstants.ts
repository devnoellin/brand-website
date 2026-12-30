/**
 * 首頁開場 Hero 與 3D 群山舞台的命名常數與純計算工具，避免元件內出現散落的 Magic Numbers。
 */

export const HALF_RATIO = 0.5
export const DEFAULT_VIEWPORT_HEIGHT = 900
export const FULL_CIRCLE_DEGREES = 360
export const HALF_CIRCLE_DEGREES = 180
export const FIXED_PRECISION_ONE = 1
export const FIXED_PRECISION_THREE = 3
export const FIXED_PRECISION_FOUR = 4
export const PAD_THREE_DIGITS = 3

// Hero 380vh 電影開場階段常數
export const HERO_TITLE_FADE_END = 0.28
export const HERO_TITLE_OPACITY_GAIN = 1.15
export const HERO_TITLE_SHIFT_Y_PX = 84
export const HERO_TITLE_SCALE_DROP = 0.16
export const HERO_TITLE_POINTER_MIN_OPACITY = 0.08
export const HERO_SHRINK_START = 0.24
export const HERO_SHRINK_SPAN = 0.44
export const HERO_SMOOTHSTEP_COEFF = 3
export const HERO_FADE_OUT_START = 0.72
export const HERO_FADE_OUT_SPAN = 0.14
export const HERO_FRAME_SCALE_DROP = 0.58
export const HERO_FRAME_MAX_RADIUS_PX = 6
export const HERO_FRAME_SHIFT_Y_PX = 18

// 3D 立體群山舞台（Mountain3DStage）常數
export const MOUNTAIN_INITIAL_YAW_RAD = -0.62
export const MOUNTAIN_SCROLL_YAW_SPAN_RAD = 2.35
export const MOUNTAIN_DRAG_YAW_SENSITIVITY = 0.006
export const MOUNTAIN_DRAG_PITCH_SENSITIVITY = 0.004
export const MOUNTAIN_MIN_PITCH_OFFSET = -0.22
export const MOUNTAIN_MAX_PITCH_OFFSET = 0.32

const SUMMIT_MAIN_X = 0.12
const SUMMIT_MAIN_Z = -0.12
const SUMMIT_EAST_X = 1.85
const SUMMIT_EAST_Z = 0.58
const SUMMIT_WEST_X = -1.82
const SUMMIT_WEST_Z = -0.55
const SUMMIT_BASE_X = -0.55
const SUMMIT_BASE_Z = 1.38

export const MOUNTAIN_SUMMIT_SPECS = [
  {
    x: SUMMIT_MAIN_X,
    z: SUMMIT_MAIN_Z,
    labelKey: 'mountain3d.peaks.main',
    elevation: '2,640m',
    isPrimary: true,
  },
  {
    x: SUMMIT_EAST_X,
    z: SUMMIT_EAST_Z,
    labelKey: 'mountain3d.peaks.east',
    elevation: '2,490m',
    isPrimary: false,
  },
  {
    x: SUMMIT_WEST_X,
    z: SUMMIT_WEST_Z,
    labelKey: 'mountain3d.peaks.west',
    elevation: '2,310m',
    isPrimary: false,
  },
  {
    x: SUMMIT_BASE_X,
    z: SUMMIT_BASE_Z,
    labelKey: 'mountain3d.peaks.base',
    elevation: '2,180m',
    isPrimary: false,
  },
] as const

export function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function clampRange(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function computeHeroTitleStyle(progress: number) {
  const fadeProgress = clampUnit(progress / HERO_TITLE_FADE_END)
  const opacity = Math.max(0, 1 - fadeProgress * HERO_TITLE_OPACITY_GAIN)
  const translateY = -fadeProgress * HERO_TITLE_SHIFT_Y_PX
  const scale = 1 - fadeProgress * HERO_TITLE_SCALE_DROP

  return {
    opacity: opacity.toFixed(FIXED_PRECISION_THREE),
    transform: `translate3d(0, ${translateY.toFixed(FIXED_PRECISION_ONE)}px, 0) scale(${scale.toFixed(FIXED_PRECISION_FOUR)})`,
    pointerEvents: opacity < HERO_TITLE_POINTER_MIN_OPACITY ? ('none' as const) : ('auto' as const),
  }
}

export function computeHeroVillaFrameStyle(progress: number) {
  const shrinkT = clampUnit((progress - HERO_SHRINK_START) / HERO_SHRINK_SPAN)
  const easedShrink = shrinkT * shrinkT * (HERO_SMOOTHSTEP_COEFF - 2 * shrinkT)
  const fadeOut = 1 - clampUnit((progress - HERO_FADE_OUT_START) / HERO_FADE_OUT_SPAN)

  const scale = 1 - easedShrink * HERO_FRAME_SCALE_DROP
  const radius = easedShrink * HERO_FRAME_MAX_RADIUS_PX
  const shiftY = -easedShrink * HERO_FRAME_SHIFT_Y_PX

  return {
    opacity: fadeOut.toFixed(FIXED_PRECISION_THREE),
    borderRadius: `${radius.toFixed(FIXED_PRECISION_ONE)}px`,
    transform: `translate3d(0, ${shiftY.toFixed(FIXED_PRECISION_ONE)}px, 0) scale(${scale.toFixed(FIXED_PRECISION_FOUR)})`,
  }
}

export function computeAzimuthLabel(scrollProgress: number, dragYawOffset: number): string {
  const rad = MOUNTAIN_INITIAL_YAW_RAD + scrollProgress * MOUNTAIN_SCROLL_YAW_SPAN_RAD + dragYawOffset
  const deg = Math.round(
    ((rad * HALF_CIRCLE_DEGREES) / Math.PI + FULL_CIRCLE_DEGREES) % FULL_CIRCLE_DEGREES
  )

  return String(deg).padStart(PAD_THREE_DIGITS, '0')
}
