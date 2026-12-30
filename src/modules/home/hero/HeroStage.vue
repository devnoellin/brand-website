<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowUpRight } from 'lucide-vue-next'
import HeroDepthCanvas from './HeroDepthCanvas.vue'
import HeroForegroundSlatsCanvas from './HeroForegroundSlatsCanvas.vue'
import { useHeroStageMotion } from './useHeroStageMotion'

const { t } = useI18n()
const heroSectionRef = ref<HTMLElement | null>(null)
const {
  localProgress,
  pointerX,
  pointerY,
  titleLayerStyle,
  villaFrameStyle,
  handlePointerMove,
  goToStays,
  scrollToPrologue,
} = useHeroStageMotion(heroSectionRef)
</script>

<template>
  <section
    ref="heroSectionRef"
    data-header-theme="light"
    class="relative h-[380vh] bg-celadonMist text-ivory"
    @pointermove="handlePointerMove"
  >
    <div class="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
      <!-- 圖層 1 (z-0)：隨進度從晨霧白平滑沉澱至淺青綠底板 -->
      <div
        class="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-celadonMist via-celadonSoft to-celadon"
      />

      <!-- 圖層 2 (z-10)：中景建築畫框（WebGL 2.5D 立體運鏡 → 縮成中央懸浮畫框） -->
      <div
        class="relative z-10 flex h-full w-full flex-col justify-between overflow-hidden bg-umber shadow-2xl shadow-pineInk/25 will-change-transform"
        :style="villaFrameStyle"
      >
        <div class="absolute inset-0">
          <HeroDepthCanvas
            image-src="/images/hero-sanctuary.jpg"
            :scroll-progress="localProgress"
            :pointer-x="pointerX"
            :pointer-y="pointerY"
          />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink/15 to-ink/60" />
        </div>

        <!-- 頂部座標微距列（隨開頭捲動上浮淡出） -->
        <div
          class="relative z-10 flex items-center justify-between px-6 pt-24 text-[11px] font-tech uppercase tracking-[0.26em] text-ink/80 md:px-12 md:pt-28"
          :style="titleLayerStyle"
        >
          <span>{{ t('brand.elevation') }}</span>
          <span class="tabular-nums">{{ t('brand.coordinates') }}</span>
        </div>

        <!-- 中央品牌主視覺大字 -->
        <div
          class="relative z-10 mx-auto my-auto flex max-w-5xl flex-col items-center px-6 text-center will-change-transform"
          :style="titleLayerStyle"
        >
          <h1
            class="font-display text-[clamp(3.2rem,9.2vw,8.6rem)] font-extralight leading-[0.9] tracking-[0.26em] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.28)]"
          >
            {{ t('brand.name') }}
          </h1>
          <div class="mt-5 flex items-center gap-4 text-[11px] font-tech uppercase tracking-[0.38em] text-white/95">
            <span class="h-[1px] w-10 bg-white/75" />
            <span>{{ t('brand.chineseName') }}</span>
            <span class="h-[1px] w-10 bg-white/75" />
          </div>
        </div>

        <!-- 底部極簡數據列 ＋ 變形膠囊 CTA -->
        <div
          class="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-8 md:px-12 md:pb-12 will-change-transform"
          :style="titleLayerStyle"
        >
          <div
            class="flex flex-col gap-6 border-t border-white/25 pt-5 md:flex-row md:items-end md:justify-between"
          >
            <div class="grid grid-cols-3 gap-6 md:gap-12">
              <div>
                <p class="font-display text-2xl font-light text-white tabular-nums md:text-4xl">
                  {{ t('hero.kpiElevationValue') }}
                </p>
                <p class="mt-1 text-[11px] tracking-[0.14em] text-white/80">
                  {{ t('hero.kpiElevationLabel') }}
                </p>
              </div>
              <div>
                <p class="font-display text-2xl font-light text-white tabular-nums md:text-4xl">
                  {{ t('hero.kpiSuitesValue') }}
                </p>
                <p class="mt-1 text-[11px] tracking-[0.14em] text-white/80">
                  {{ t('hero.kpiSuitesLabel') }}
                </p>
              </div>
              <div>
                <p class="font-display text-2xl font-light text-white tabular-nums md:text-4xl">
                  {{ t('hero.kpiTrailsValue') }}
                </p>
                <p class="mt-1 text-[11px] tracking-[0.14em] text-white/80">
                  {{ t('hero.kpiTrailsLabel') }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button
                type="button"
                class="btn-morph text-white backdrop-blur-sm"
                @click="goToStays"
              >
                <span>{{ t('hero.cta') }}</span>
                <ArrowUpRight class="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                class="btn-circle-icon text-white hover:text-pineInk"
                :aria-label="t('hero.scrollHint')"
                @click="scrollToPrologue"
              >
                <ArrowDown class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 圖層 3 (z-20)：全透明前景階梯木柵雲林＋像素飛鳥畫布（直接壓過中景建築畫框） -->
      <HeroForegroundSlatsCanvas :progress="localProgress" />

      <!-- 底部極簡幀進度標尺（380vh 精準幀控回饋） -->
      <div
        class="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-center justify-between px-6 font-mono text-[10px] uppercase tracking-[0.26em] text-pineInk/55 md:px-12"
      >
        <span>MONTERRA · ALPINE SANCTUARY</span>
        <span data-testid="hero-frame-hud" class="tabular-nums">
          FRAME {{ String(Math.round(localProgress * 120)).padStart(3, '0') }} / 120
        </span>
      </div>
    </div>
  </section>
</template>
