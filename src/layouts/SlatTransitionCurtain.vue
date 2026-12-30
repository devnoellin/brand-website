<script setup lang="ts">
import { ref } from 'vue'
import { useTransitionCurtain } from '@/layouts/useTransitionCurtain'

const rootRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const { curtainPhase, totalCells, setCellRef } = useTransitionCurtain(rootRef, overlayRef)
</script>

<template>
  <div
    ref="rootRef"
    :data-curtain-phase="curtainPhase"
    class="pointer-events-none fixed inset-0 z-[90] invisible"
    aria-hidden="true"
  >
    <div ref="overlayRef" class="absolute inset-0 bg-celadon opacity-0" />
    <div class="relative grid h-full w-full grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(12,minmax(0,1fr))]">
      <div
        v-for="cellIndex in totalCells"
        :key="`curtain-cell-${cellIndex}`"
        :ref="(el) => setCellRef(el, cellIndex - 1)"
        class="h-full w-full bg-celadonSoft will-change-transform border-r border-pineInk/[0.07]"
      />
    </div>
  </div>
</template>
