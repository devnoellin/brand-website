<script setup lang="ts">
import { ref } from 'vue'
import { useWovenHalftoneCanvas } from './useWovenHalftoneCanvas'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    secondaryImageSrc?: string
    blend?: number
    phase?: number
    reveal?: number
    colorReveal?: number
    mode?: 'darkBg' | 'lightBg'
    slatPitch?: number
  }>(),
  {
    secondaryImageSrc: '',
    blend: 0,
    phase: 0,
    reveal: 1,
    colorReveal: 0,
    mode: 'lightBg',
    slatPitch: 4,
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)

useWovenHalftoneCanvas(canvasRef, props)
</script>

<template>
  <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true" />
</template>
