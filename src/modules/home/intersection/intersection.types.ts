/**
 * 光柵交集顯像劇場模組領域型別定義。
 */

export type IntersectionSurfaceMode = 'lightBg' | 'darkBg'

export interface OpticalScene {
  id: string
  code: string
  labelKey: string
  image: string
  secondaryImage: string
}

export interface IntersectionOpticalState {
  effectivePhase: number
  colorReveal: number
  dwellScale: number
  slatLayerOpacity: number
  blendAmount: number
  focusPercent: number
  scrollPercent: number
  colorPercent: number
  crosshairLeftPercent: number
  crosshairOpacity: number
}
