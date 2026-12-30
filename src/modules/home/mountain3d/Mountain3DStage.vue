<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Alpine3DMountainCanvas from './Alpine3DMountainCanvas.vue'
import { useMountain3DInteraction } from './useMountain3DInteraction'

const { t } = useI18n()
const stageRef = ref<HTMLElement | null>(null)
const {
  scrollProgress,
  dragYawOffset,
  dragPitchOffset,
  azimuthDegrees,
  summitBeacons,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
} = useMountain3DInteraction(stageRef)
</script>

<template>
  <section
    id="mountain-3d"
    ref="stageRef"
    data-header-theme="light"
    class="relative h-[185vh] bg-gradient-to-b from-celadonSoft via-sand to-celadon text-ink"
  >
    <div
      class="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pb-8 pt-24 md:px-12 md:pb-10"
    >
      <!-- 背景層：高山雲海群峰實景視差 + 淺青綠晨霧過渡 + 方位羅盤細環 -->
      <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/images/alpine-peaks-forest.jpg"
          alt="Distant misty alpine mountain peaks and conifer forest"
          loading="lazy"
          decoding="async"
          class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          :style="{
            opacity: 0.48,
            filter: 'saturate(0.65) brightness(1.08) contrast(0.95)',
            transform: `translate3d(${((scrollProgress - 0.5) * -42).toFixed(1)}px, 0, 0) scale(${(1.08 + scrollProgress * 0.05).toFixed(3)})`,
          }"
        />
        <!-- 頂部與底部柔和融入淺青綠晨霧，中央完整透出遠山雲海與冷杉森林層次 -->
        <div
          class="absolute inset-0"
          style="
            background: linear-gradient(
              180deg,
              rgba(230, 239, 233, 0.88) 0%,
              rgba(220, 230, 223, 0.18) 46%,
              rgba(220, 230, 223, 0.92) 100%
            );
          "
        />
        <!-- 隨方位角緩慢旋轉的極細山岳羅盤等高環 -->
        <svg
          viewBox="0 0 800 800"
          class="absolute left-1/2 top-[54%] h-[min(86vw,780px)] w-[min(86vw,780px)] -translate-x-1/2 -translate-y-1/2 text-pineInk/20"
          :style="{ transform: `translate(-50%, -50%) rotate(${Number(azimuthDegrees) * 0.35}deg)` }"
        >
          <circle cx="400" cy="400" r="340" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 9" />
          <circle cx="400" cy="400" r="245" fill="none" stroke="currentColor" stroke-width="0.7" opacity="0.65" />
          <line x1="400" y1="36" x2="400" y2="74" stroke="currentColor" stroke-width="1" />
          <line x1="400" y1="726" x2="400" y2="764" stroke="currentColor" stroke-width="1" />
          <line x1="36" y1="400" x2="74" y2="400" stroke="currentColor" stroke-width="1" />
          <line x1="726" y1="400" x2="764" y2="400" stroke="currentColor" stroke-width="1" />
        </svg>
      </div>

      <!-- 頂部極簡標題與即時方位角讀數 -->
      <div class="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">
            {{ t('mountain3d.eyebrow') }}
          </p>
          <h2 class="mt-2 font-serif text-3xl text-ink md:text-5xl">
            {{ t('mountain3d.title') }}
          </h2>
        </div>

        <div class="flex items-center gap-6 font-mono text-xs uppercase tracking-[0.2em] tabular-nums text-inkMuted">
          <span data-testid="mountain-azimuth">AZIMUTH {{ azimuthDegrees }}°</span>
          <span class="text-bronze">2,180m — 2,640m</span>
        </div>
      </div>

      <!-- 中央半透明霧面建築 3D 群山畫布 -->
      <div
        class="relative z-10 my-2 flex-1 cursor-grab select-none touch-pan-y active:cursor-grabbing"
        @pointerdown="handlePointerDown"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointercancel="handlePointerUp"
      >
        <Alpine3DMountainCanvas
          :scroll-progress="scrollProgress"
          :drag-yaw-offset="dragYawOffset"
          :drag-pitch-offset="dragPitchOffset"
          :beacons="summitBeacons"
        />
      </div>

      <!-- 底部極簡捲動旋轉進度線 -->
      <div class="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 border-t border-ink/15 pt-4">
        <span class="font-mono text-[11px] uppercase tracking-[0.22em] text-inkMuted">
          {{ t('mountain3d.hint') }}
        </span>

        <div class="flex items-center gap-3">
          <div class="h-[2px] w-28 overflow-hidden bg-ink/15 sm:w-44">
            <div
              class="h-full bg-bronze transition-transform duration-75"
              :style="{ width: `${Math.round(scrollProgress * 100)}%` }"
            />
          </div>
          <span class="font-mono text-[11px] tabular-nums text-bronze">
            {{ String(Math.round(scrollProgress * 100)).padStart(3, '0') }}%
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
