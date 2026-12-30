<script setup lang="ts">
import { ref } from 'vue'
import { useAlpineSlatDioramaCanvas } from './useAlpineSlatDioramaCanvas'

const props = withDefaults(
  defineProps<{
    imageSrc?: string
    scrollProgress?: number
    pointerX?: number
    isCompact?: boolean
    edgeColorTop?: string
    edgeColorBottom?: string
  }>(),
  {
    imageSrc: '/images/diorama-alpine-ridge.jpg',
    scrollProgress: 0.5,
    pointerX: 0,
    isCompact: false,
    edgeColorTop: '#EDF2EE',
    edgeColorBottom: '#E6EFE9',
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)

useAlpineSlatDioramaCanvas(canvasRef, props)
</script>

<template>
  <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true" />
</template>
