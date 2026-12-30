<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Snowflake, Sun } from 'lucide-vue-next'
import { MARQUEE_SLOT_IDS } from './seasonsConstants'
import { useSeasonsAction } from './useSeasonsAction'
import { useSeasonsStore } from './useSeasonsStore'

const { t } = useI18n()
const seasonsStore = useSeasonsStore()
const seasonsAction = useSeasonsAction()
</script>

<template>
  <section
    data-header-theme="dark"
    class="relative overflow-hidden bg-pineSurface py-24 text-ivory md:py-32"
  >
    <div class="marquee-fade mb-14 overflow-hidden border-y border-ivory/15 py-3.5">
      <div class="animate-marquee gap-8 font-serif text-2xl tracking-[0.24em] text-ivory/75 uppercase md:text-4xl">
        <span v-for="slotId in MARQUEE_SLOT_IDS" :key="slotId" class="whitespace-nowrap">
          {{ t('seasons.marqueeText') }}
        </span>
      </div>
    </div>

    <div class="relative z-10 mx-auto max-w-[1360px] px-6 md:px-12">
      <div class="grid gap-12 lg:grid-cols-12 lg:items-center">
        <!-- 左側：互動弧形撥盤與精簡數據 -->
        <div class="space-y-8 lg:col-span-5">
          <div>
            <p class="font-mono text-[11px] uppercase tracking-[0.28em] text-bronzeLight">
              {{ seasonsStore.activeSeason === 'summer' ? t('seasons.summerTag') : t('seasons.winterTag') }}
            </p>
            <h2 class="mt-3 font-serif text-4xl leading-tight text-ivory md:text-5xl">
              {{ t('seasons.title') }}
            </h2>
          </div>

          <div
            class="relative select-none touch-none rounded-2xl border border-ivory/15 bg-pineDeep/85 p-5"
            @pointerdown="seasonsAction.handlePointerDown"
            @pointermove="seasonsAction.handlePointerMove"
            @pointerup="seasonsAction.handlePointerUp"
            @pointercancel="seasonsAction.handlePointerUp"
          >
            <svg viewBox="0 0 400 132" class="w-full overflow-visible" aria-hidden="true">
              <path
                d="M 60 112 Q 200 -38 340 112"
                fill="none"
                stroke="rgba(226, 236, 230, 0.28)"
                stroke-width="1.5"
                stroke-dasharray="5 6"
              />
              <circle :cx="seasonsStore.dialPoint.x" :cy="seasonsStore.dialPoint.y" r="14" fill="#7E9E8E" fill-opacity="0.25" />
              <circle :cx="seasonsStore.dialPoint.x" :cy="seasonsStore.dialPoint.y" r="7" fill="#F2EDE4" stroke="#7E9E8E" stroke-width="2" />
            </svg>

            <div class="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                :class="[
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-all duration-300',
                  seasonsStore.activeSeason === 'summer'
                    ? 'border-bronzeLight bg-bronze/25 text-ivory'
                    : 'border-ivory/20 text-stone hover:text-ivory',
                ]"
                @pointerdown.stop
                @click.stop="seasonsAction.selectSeason('summer')"
              >
                <Sun class="h-4 w-4 text-bronzeLight" />
                <span>{{ t('seasons.summerLabel') }}</span>
              </button>

              <button
                type="button"
                :class="[
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-all duration-300',
                  seasonsStore.activeSeason === 'winter'
                    ? 'border-bronzeLight bg-bronze/25 text-ivory'
                    : 'border-ivory/20 text-stone hover:text-ivory',
                ]"
                @pointerdown.stop
                @click.stop="seasonsAction.selectSeason('winter')"
              >
                <Snowflake class="h-4 w-4 text-bronzeLight" />
                <span>{{ t('seasons.winterLabel') }}</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4 border-t border-ivory/15 pt-6">
            <div>
              <p class="text-[11px] uppercase tracking-[0.16em] text-stone">
                {{ t('seasons.kpiLabelTemp') }}
              </p>
              <p class="mt-1 font-mono text-base tabular-nums text-ivory">
                {{ seasonsStore.activeSeason === 'summer' ? t('seasons.summerTemp') : t('seasons.winterTemp') }}
              </p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.16em] text-stone">
                {{ t('seasons.kpiLabelHighlight') }}
              </p>
              <p class="mt-1 font-mono text-sm tabular-nums text-bronzeLight">
                {{
                  seasonsStore.activeSeason === 'summer'
                    ? t('seasons.summerVisibility')
                    : t('seasons.winterVisibility')
                }}
              </p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.16em] text-stone">
                {{ t('seasons.kpiLabelAltitude') }}
              </p>
              <p class="mt-1 font-mono text-base tabular-nums text-ivory">
                {{ t('brand.elevation') }}
              </p>
            </div>
          </div>
        </div>

        <!-- 右側：盛夏／冬韻高清彩色實景平滑漸變攝影框 -->
        <div class="lg:col-span-7">
          <div class="relative aspect-[16/10] overflow-hidden rounded-sm border border-ivory/15 bg-pineDeep shadow-2xl">
            <img
              src="/images/hero-sanctuary.jpg"
              alt="Summer alpine cloudsea sanctuary at Monterra"
              loading="lazy"
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover brightness-[1.08] transition-transform duration-700 ease-editorial-out"
              :style="{ transform: `scale(${1 + seasonsStore.dialProgress * 0.04})` }"
            />
            <img
              src="/images/season-winter-ridge.jpg"
              alt="Winter frost twilight at Monterra"
              loading="lazy"
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover brightness-[1.08] transition-all duration-500 ease-editorial-out"
              :style="{
                opacity: seasonsStore.dialProgress,
                transform: `scale(${1.04 - seasonsStore.dialProgress * 0.04})`,
              }"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
