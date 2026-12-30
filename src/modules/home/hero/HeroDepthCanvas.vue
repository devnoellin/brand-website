<script setup lang="ts">
import { ref } from 'vue'
import { useHeroDepthCanvas } from './useHeroDepthCanvas'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    scrollProgress?: number
    pointerX?: number
    pointerY?: number
  }>(),
  {
    scrollProgress: 0,
    pointerX: 0,
    pointerY: 0,
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { isWebglReady } = useHeroDepthCanvas(canvasRef, props)
</script>

<template>
  <div class="relative h-full w-full overflow-hidden">
    <img
      :src="imageSrc"
      alt="Monterra Alpine Sanctuary at dawn"
      fetchpriority="high"
      decoding="async"
      class="absolute inset-0 h-full w-full object-cover object-center"
    />
    <canvas
      ref="canvasRef"
      class="absolute inset-0 block h-full w-full transition-opacity duration-500"
      :class="isWebglReady ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    />
  </div>
</template>
