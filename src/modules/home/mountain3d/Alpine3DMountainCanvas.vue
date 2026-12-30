<script setup lang="ts">
import { ref } from 'vue'
import type { SummitBeacon } from './alpine3dGeometry'
import { useAlpine3DMountainCanvas } from './useAlpine3DMountainCanvas'

export type { SummitBeacon }

const props = withDefaults(
  defineProps<{
    scrollProgress?: number
    dragYawOffset?: number
    dragPitchOffset?: number
    beacons?: SummitBeacon[]
  }>(),
  {
    scrollProgress: 0,
    dragYawOffset: 0,
    dragPitchOffset: 0,
    beacons: () => [],
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)

useAlpine3DMountainCanvas(canvasRef, props)
</script>

<template>
  <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true" />
</template>
