<script setup lang="ts">
import { ref } from 'vue'
import { useSlatCurtainBridgeCanvas } from './useSlatCurtainBridgeCanvas'

const props = withDefaults(
  defineProps<{
    topColor?: string
    bottomColor?: string
    variant?: 'mist' | 'forest' | 'mountains'
  }>(),
  {
    topColor: '#E4ECE6',
    bottomColor: '#1E2B26',
    variant: 'forest',
  }
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { mistGradientStyle } = useSlatCurtainBridgeCanvas(canvasRef, props)
</script>

<template>
  <div
    v-if="variant === 'mist'"
    class="relative -my-[2px] h-16 w-full md:h-24"
    :style="mistGradientStyle"
    aria-hidden="true"
  />

  <div v-else class="relative -my-[2px] h-44 w-full overflow-hidden md:h-60">
    <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true" />
  </div>
</template>
