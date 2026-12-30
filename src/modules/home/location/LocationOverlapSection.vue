<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import { SANCTUARY_LANDMARKS } from '@/core/data/locationCatalog'
import { useMagnetEffect } from '@/core/motion/useMagnetEffect'
import { LOCATION_RING_CIRCUMFERENCE, LOCATION_RING_RADIUS } from './locationConstants'
import { useLocationAction } from './useLocationAction'
import { useLocationStore } from './useLocationStore'

/**
 * 破格 4 層非對稱疊層區段（深底等高線地圖 × 跨欄淺青霧圓環進度卡 × 跨界反向視差直式攝影 × 156px 磁吸細圓圈 CTA）。
 */

const { t } = useI18n()
const locationStore = useLocationStore()
const locationAction = useLocationAction()
const { magnetOuterStyle, magnetInnerStyle, handleMagnetMove, resetMagnet } = useMagnetEffect()
</script>

<template>
  <section
    id="location-overlap"
    data-header-theme="dark"
    class="relative overflow-hidden bg-pineSurface px-6 py-24 text-ivory md:px-12 md:py-36"
  >
    <div class="mx-auto max-w-[1440px]">
      <!-- 上半部：左 7 欄深底向量等高線地形圖 ＋ 右 5 欄建築大寫宣言與變形膠囊鈕 -->
      <div class="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        <!-- 左欄：互動式山岳等高線地圖與像素木柵 MT 標誌 -->
        <div class="relative lg:col-span-7">
          <div class="relative aspect-[16/10] w-full overflow-hidden border border-ivory/10 bg-pineDeep/60">
            <svg
              viewBox="0 0 800 500"
              class="h-full w-full"
              aria-hidden="true"
            >
              <!-- 細緻等高線與溪谷路徑 -->
              <g fill="none" stroke="rgba(220, 230, 223, 0.14)" stroke-width="1">
                <path d="M-20,390 C130,330 210,190 360,210 C510,230 620,110 820,140" />
                <path d="M-20,440 C150,370 250,240 400,260 C560,280 650,165 820,195" />
                <path d="M20,490 C190,410 290,305 445,320 C600,335 690,230 820,255" />
                <path d="M-20,280 C120,230 180,100 330,120 C470,138 560,40 740,50" />
                <path d="M60,120 C160,180 290,150 420,90 C540,35 660,90 790,30" />
              </g>
              <!-- 溪谷主軸暗帶 -->
              <path
                d="M270,-10 C295,120 230,220 260,340 C285,430 220,480 190,520"
                fill="none"
                stroke="rgba(220, 230, 223, 0.08)"
                stroke-width="26"
                stroke-linecap="round"
              />
              <!-- 莊園核心木柵化 MT 標誌（像素直條語彙） -->
              <g transform="translate(320, 206)" fill="#DCE6DF">
                <rect x="0" y="0" width="3" height="24" />
                <rect x="5" y="4" width="3" height="20" />
                <rect x="10" y="9" width="3" height="15" />
                <rect x="15" y="4" width="3" height="20" />
                <rect x="20" y="0" width="3" height="24" />
                <rect x="30" y="0" width="18" height="4" />
                <rect x="37" y="4" width="4" height="20" />
              </g>
            </svg>

            <!-- 6 處可點擊座標點 -->
            <button
              v-for="(pin, idx) in SANCTUARY_LANDMARKS"
              :key="pin.id"
              type="button"
              :style="{ left: `${pin.x}%`, top: `${pin.y}%` }"
              class="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-celadon"
              @click="locationAction.selectLandmark(idx)"
            >
              <span class="flex items-center gap-2">
                <span
                  class="flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300"
                  :class="
                    locationStore.activeIndex === idx
                      ? 'scale-110 border-celadon bg-celadon/25'
                      : 'border-ivory/40 bg-pineDeep/70 group-hover:border-ivory'
                  "
                >
                  <span
                    class="h-1.5 w-1.5 rounded-full"
                    :class="locationStore.activeIndex === idx ? 'bg-celadon' : 'bg-ivory/75'"
                  />
                </span>
                <span
                  class="hidden whitespace-nowrap font-tech text-[9px] uppercase tracking-[0.18em] transition-colors sm:inline"
                  :class="locationStore.activeIndex === idx ? 'text-celadon' : 'text-ivory/60 group-hover:text-ivory'"
                >
                  {{ t(pin.titleKey) }}
                </span>
              </span>
            </button>
          </div>
        </div>

        <!-- 右欄：大寫建築宣言 ＋ 變形膠囊諮詢鈕 -->
        <div class="flex flex-col justify-between pt-2 lg:col-span-5 lg:pl-6">
          <p class="font-tech text-[10px] uppercase tracking-[0.3em] text-celadon/75">
            {{ t('locationOverlap.eyebrow') }}
          </p>
          <h2
            data-reveal="heading"
            class="mt-6 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] uppercase leading-[1.35] tracking-[0.06em] text-ivory"
          >
            {{ t('locationOverlap.manifesto') }}
          </h2>
          <div class="mt-9">
            <button
              type="button"
              class="btn-morph-solid text-pineInk"
              style="--btn-bg: #dce6df"
              @click="locationAction.openInquiry()"
            >
              <span>{{ t('locationOverlap.consultCta') }}</span>
              <ArrowUpRight class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- 下半部：破格 3 層非對稱疊層（左座標＋磁吸圓環 / 中跨界反向視差實景 / 右下壓淺青霧圓環卡） -->
      <div class="relative mt-16 grid grid-cols-1 items-start gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-0">
        <!-- 左欄（3 cols）：座標地址 ＋ 156px 磁吸細圓圈 CTA -->
        <div class="flex flex-col justify-between gap-12 lg:col-span-3 lg:pt-14">
          <div class="space-y-3">
            <p class="font-tech text-[10px] uppercase tracking-[0.28em] text-celadon/70">
              {{ t('locationOverlap.addressEyebrow') }}
            </p>
            <p class="font-tech text-xs leading-relaxed tracking-[0.14em] text-ivory/85">
              {{ t('footer.locationAddress') }}
            </p>
            <p class="font-mono text-[11px] tabular-nums tracking-[0.2em] text-ivory/55">
              {{ t('brand.coordinates') }} · {{ t('brand.elevation') }}
            </p>
          </div>

          <div class="pt-4">
            <button
              type="button"
              class="btn-magnetic-ring border-celadon/55 text-ivory hover:bg-celadon hover:text-pineInk"
              :style="magnetOuterStyle"
              @pointermove="handleMagnetMove"
              @pointerleave="resetMagnet"
              @click="locationAction.openInquiry()"
            >
              <span class="px-5 text-center" :style="magnetInnerStyle">
                {{ t('locationOverlap.ringCta') }}
              </span>
            </button>
          </div>
        </div>

        <!-- 中欄（4 cols）：跨界反向視差直式實景攝影（parallax UP，騎跨深淺兩區） -->
        <div
          data-parallax="up"
          class="relative z-20 lg:col-span-4 lg:-mr-10 lg:mt-6"
        >
          <div class="relative aspect-[3/4] w-full overflow-hidden border border-ivory/15 bg-pineDeep shadow-2xl shadow-obsidian/45">
            <img
              v-for="(item, idx) in SANCTUARY_LANDMARKS"
              :key="item.id"
              :src="item.image"
              :alt="t(item.titleKey)"
              loading="lazy"
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-editorial-out"
              :class="locationStore.activeIndex === idx ? 'scale-100 opacity-100' : 'scale-105 opacity-0'"
            />
            <div class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-pineDeep/75 via-transparent to-transparent p-5">
              <p class="font-mono text-[10px] uppercase tracking-[0.26em] text-celadon/90">
                {{ locationStore.activeLandmark.indexLabel }} · {{ t(locationStore.activeLandmark.captionKey) }}
              </p>
            </div>
          </div>
        </div>

        <!-- 右欄（5 cols）：跨欄淺青霧大圓環進度卡片（parallax DOWN，與中欄反向錯位） -->
        <div
          data-parallax="down"
          class="relative z-10 bg-celadon p-8 text-pineInk shadow-2xl shadow-obsidian/30 md:p-12 lg:col-span-5 lg:-mt-16 lg:pl-16"
        >
          <div class="flex items-center justify-between">
            <span class="font-tech text-[10px] uppercase tracking-[0.28em] text-pineInk/70">
              {{ t('locationOverlap.radiusEyebrow') }}
            </span>
            <span class="font-mono text-[11px] tabular-nums tracking-[0.2em] text-pineInk/60">
              {{ t('brand.elevation') }}
            </span>
          </div>

          <!-- 動態 SVG 大圓環進度圈 -->
          <div class="relative mx-auto my-8 flex h-60 w-60 items-center justify-center">
            <svg viewBox="0 0 240 240" class="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                :r="LOCATION_RING_RADIUS"
                fill="none"
                stroke="rgba(30, 45, 39, 0.16)"
                stroke-width="1.25"
              />
              <circle
                cx="120"
                cy="120"
                :r="LOCATION_RING_RADIUS"
                fill="none"
                stroke="#1E2D27"
                stroke-width="1.8"
                stroke-linecap="round"
                :stroke-dasharray="LOCATION_RING_CIRCUMFERENCE"
                :stroke-dashoffset="locationStore.ringDashOffset"
                class="transition-[stroke-dashoffset] duration-700 ease-editorial-out"
              />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <p
                data-testid="location-distance"
                class="font-display text-3xl font-light tracking-[0.12em] text-pineInk tabular-nums md:text-4xl"
              >
                {{ locationStore.activeLandmark.distanceValue }}
              </p>
              <p class="mt-1 font-tech text-[10px] uppercase tracking-[0.22em] text-pineInk/70">
                {{ t(locationStore.activeLandmark.distanceUnitKey) }}
              </p>
            </div>
          </div>

          <div class="text-center">
            <h3
              data-testid="location-active-title"
              class="font-serif text-2xl tracking-[0.06em] text-pineInk md:text-3xl"
            >
              {{ t(locationStore.activeLandmark.titleKey) }}
            </h3>
          </div>

          <!-- 底部頁碼與圓形反色切換按鈕 -->
          <div class="mt-10 flex items-center justify-between border-t border-pineInk/15 pt-6">
            <span class="font-mono text-xs tabular-nums tracking-[0.26em] text-pineInk/75">
              {{ locationStore.activeLandmark.indexLabel }} &nbsp;|&nbsp; 0{{ SANCTUARY_LANDMARKS.length }}
            </span>
            <div class="flex items-center gap-3">
              <button
                type="button"
                class="btn-circle-icon text-pineInk hover:text-celadon"
                :aria-label="t('locationOverlap.prevAria')"
                @click="locationAction.stepLandmark(-1)"
              >
                <ArrowLeft class="h-4 w-4" />
              </button>
              <button
                type="button"
                class="btn-circle-icon text-pineInk hover:text-celadon"
                :aria-label="t('locationOverlap.nextAria')"
                @click="locationAction.stepLandmark(1)"
              >
                <ArrowRight class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
