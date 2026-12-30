/**
 * 山岳路線與體驗模組領域型別定義。
 */

export type { ExperienceCard, ExpeditionRoute } from '@/core/data/experiencesCatalog'

export interface ExpeditionWaypoint {
  elevationM: number
  labelKey: string
}

export interface ExpeditionElevationPoint extends ExpeditionWaypoint {
  x: number
  y: number
}
