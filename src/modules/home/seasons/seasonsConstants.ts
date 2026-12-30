/**
 * 雙季光柵弧形撥盤（SeasonsArcSection）命名常數與純計算工具。
 */

import type { SeasonDialPoint } from './seasons.types'

export const SEASON_MIDPOINT_RATIO = 0.5
export const SEASONS_ARC_ORIGIN_X = 60
export const SEASONS_ARC_SPAN_X = 280
export const SEASONS_ARC_BASE_Y = 112
export const SEASONS_ARC_HEIGHT_Y = 76

export const MARQUEE_SLOT_IDS = [
  'marquee-01',
  'marquee-02',
  'marquee-03',
  'marquee-04',
  'marquee-05',
  'marquee-06',
] as const

export function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function computeSeasonDialPoint(progress: number): SeasonDialPoint {
  const x = SEASONS_ARC_ORIGIN_X + progress * SEASONS_ARC_SPAN_X
  const y = SEASONS_ARC_BASE_Y - Math.sin(progress * Math.PI) * SEASONS_ARC_HEIGHT_Y

  return { x, y }
}
