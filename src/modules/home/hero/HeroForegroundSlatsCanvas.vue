<script setup lang="ts">
import { ref } from 'vue'
import { useHeroForegroundSlatsCanvas } from './useHeroForegroundSlatsCanvas'

const props = withDefaults(
  defineProps<{
    progress: number
    inkColor?: string
  }>(),
  {
    inkColor: '#1E2D27',
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)

useHeroForegroundSlatsCanvas(canvasRef, props)
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none absolute inset-0 z-20 block h-full w-full"
    aria-hidden="true"
  />
</template>
