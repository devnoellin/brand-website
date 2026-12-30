import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { EXPEDITION_ROUTES } from '@/core/data/experiencesCatalog'
import type { ExpeditionElevationPoint } from './expeditions.types'

const ELEVATION_MIN_M = 1800
const ELEVATION_MAX_M = 3000
const CHART_ORIGIN_X = 40
const CHART_SPAN_X = 520
const CHART_BASE_Y = 175
const CHART_SPAN_Y = 130

export const useExpeditionsStore = defineStore('expeditions', () => {
  const activeRouteIndex = ref(0)

  const activeRoute = computed(
    () => EXPEDITION_ROUTES[activeRouteIndex.value] ?? EXPEDITION_ROUTES[0],
  )

  const elevationPoints = computed<ExpeditionElevationPoint[]>(() => {
    const waypoints = activeRoute.value.waypoints
    const elevationSpan = ELEVATION_MAX_M - ELEVATION_MIN_M

    return waypoints.map((waypoint, index) => {
      const x = CHART_ORIGIN_X + (index / Math.max(1, waypoints.length - 1)) * CHART_SPAN_X
      const ratio = (waypoint.elevationM - ELEVATION_MIN_M) / elevationSpan
      const y = CHART_BASE_Y - ratio * CHART_SPAN_Y

      return { ...waypoint, x, y }
    })
  })

  const polylineString = computed(() =>
    elevationPoints.value.map((point) => `${point.x},${point.y}`).join(' '),
  )

  return {
    activeRouteIndex,
    activeRoute,
    elevationPoints,
    polylineString,
  }
})
