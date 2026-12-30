<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import WovenHalftoneCanvas from './WovenHalftoneCanvas.vue'
import { OPTICAL_SCENES, resolveTabClass } from './intersectionConstants'
import { useIntersectionAction } from './useIntersectionAction'
import { useIntersectionStore } from './useIntersectionStore'

const { t } = useI18n()
const intersectionStore = useIntersectionStore()
const intersectionAction = useIntersectionAction()
const stageRef = ref<HTMLElement | null>(null)

onMounted(() => {
  intersectionAction.bindScroll(stageRef)
})

onUnmounted(() => {
  intersectionAction.unbindScroll()
})
</script>

<template>
  <section
    id="optical-intersection"
    ref="stageRef"
    :data-header-theme="intersectionStore.surfaceMode === 'lightBg' ? 'light' : 'dark'"
    :class="[
      'relative h-[245vh] transition-colors duration-700',
      intersectionStore.surfaceMode === 'lightBg' ? 'bg-celadon text-ink' : 'bg-pineSurface text-ivory',
    ]"
  >
    <div
      class="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pb-8 pt-24 md:px-12 md:pb-10"
    >
      <!-- 極簡頂部索引列 -->
      <div class="mx-auto flex w-full max-w-[1380px] flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.28em] opacity-65">
            {{ t('intersection.eyebrow') }}
          </p>
          <h2 class="mt-2 font-serif text-3xl tracking-wide md:text-5xl">
            {{ t('intersection.title') }}
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="(scene, idx) in OPTICAL_SCENES"
            :key="scene.id"
            type="button"
            :class="[
              'rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors',
              resolveTabClass(
                intersectionStore.surfaceMode,
                intersectionStore.activeIndex === idx
              ),
            ]"
            @click="intersectionAction.selectScene(idx)"
          >
            {{ scene.code }} · {{ t(scene.labelKey) }}
          </button>

          <button
            type="button"
            :class="[
              'rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors',
              intersectionStore.surfaceMode === 'lightBg'
                ? 'border-bronze/60 text-ink hover:bg-bronze/15'
                : 'border-bronzeLight/55 text-bronzeLight hover:bg-bronze/15',
            ]"
            @click="intersectionAction.toggleSurface()"
          >
            {{ t('intersection.invertPolarity') }}
          </button>
        </div>
      </div>

      <!-- 主視覺：底層高清彩色原圖 + 上層隨捲動漸變顯影之淺青綠雙層木柵畫布 -->
      <div
        :class="[
          'relative mx-auto my-4 w-full max-w-[1380px] flex-1 cursor-ew-resize overflow-hidden rounded-sm border select-none shadow-2xl',
          intersectionStore.surfaceMode === 'lightBg'
            ? 'border-ink/[0.12] shadow-ink/10'
            : 'border-ivory/15 shadow-obsidian/30',
        ]"
        @pointermove="intersectionAction.updatePointerPhase"
        @pointerleave="intersectionAction.clearManualPhase"
      >
        <!-- 高清彩色實景原圖（快速漸變顯影後於停留段微微推鏡滯留） -->
        <img
          :src="intersectionStore.activeScene.image"
          :alt="t(intersectionStore.activeScene.labelKey)"
          loading="lazy"
          decoding="async"
          class="absolute inset-0 h-full w-full object-cover brightness-[1.06] contrast-[1.02] transition-transform duration-150 will-change-transform"
          :style="{ transform: `scale(${intersectionStore.opticalState.dwellScale})` }"
        />

        <!-- 淺青綠木柵漸變染色畫布（由純木柵 → 滲出彩色 → 平滑淡出顯示原圖） -->
        <div
          class="absolute inset-0 transition-opacity duration-150"
          :style="{ opacity: intersectionStore.opticalState.slatLayerOpacity }"
        >
          <WovenHalftoneCanvas
            :image-src="intersectionStore.activeScene.image"
            :secondary-image-src="intersectionStore.activeScene.secondaryImage"
            :blend="intersectionStore.opticalState.blendAmount"
            :phase="intersectionStore.opticalState.effectivePhase"
            :color-reveal="intersectionStore.opticalState.colorReveal"
            :mode="intersectionStore.surfaceMode"
            :slat-pitch="4"
          />
        </div>

        <!-- 隨捲動與游標移動的垂直光柵準星（原圖完全顯示時自然淡隱） -->
        <div
          class="pointer-events-none absolute inset-y-0 w-[1px] bg-white/75 shadow-[0_0_10px_rgba(255,255,255,0.75)] transition-all duration-100"
          :style="{
            left: `${intersectionStore.opticalState.crosshairLeftPercent}%`,
            opacity: intersectionStore.opticalState.crosshairOpacity,
          }"
        />
      </div>

      <!-- 底部捲動相位與彩色漸變狀態列 -->
      <div
        class="mx-auto flex w-full max-w-[1380px] flex-col items-stretch justify-between gap-4 border-t border-current/15 pt-4 sm:flex-row sm:items-center"
      >
        <span class="font-mono text-[11px] uppercase tracking-[0.22em] opacity-70">
          {{ t('intersection.hint') }}
        </span>

        <div class="flex items-center gap-4">
          <input
            type="range"
            min="-0.85"
            max="0.85"
            step="0.01"
            :value="intersectionStore.opticalState.effectivePhase"
            aria-label="Optical louver intersection phase"
            class="h-1 w-40 cursor-pointer accent-bronze focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze sm:w-56"
            @input="intersectionAction.updateSliderPhase"
          />
          <span
            data-testid="optical-focus"
            class="min-w-[196px] text-right font-mono text-xs tabular-nums opacity-85"
          >
            SCROLL {{ String(intersectionStore.opticalState.scrollPercent).padStart(3, '0') }}% ·
            {{
              intersectionStore.opticalState.colorPercent > 0
                ? `COLOR ${String(intersectionStore.opticalState.colorPercent).padStart(3, '0')}%`
                : `FOCUS ${String(intersectionStore.opticalState.focusPercent).padStart(3, '0')}%`
            }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
