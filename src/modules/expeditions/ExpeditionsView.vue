<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight, Mountain } from 'lucide-vue-next'
import { EXPEDITION_ROUTES } from '@/core/data/experiencesCatalog'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useExpeditionsAction } from './useExpeditionsAction'
import { useExpeditionsStore } from './useExpeditionsStore'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
const expeditionsStore = useExpeditionsStore()
const expeditionsAction = useExpeditionsAction()
</script>

<template>
  <div data-header-theme="dark" class="min-h-screen bg-obsidian pb-28 pt-28 text-ivory md:pt-36">
    <div class="mx-auto max-w-[1360px] px-6 md:px-12">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-ivory hover:text-obsidian"
        @click="experienceStore.navigateWithCurtain(router, '/')"
      >
        <ArrowLeft class="h-3.5 w-3.5" />
        <span>{{ t('nav.back') }}</span>
      </button>

      <header class="mt-10 max-w-3xl">
        <p class="font-mono text-[11px] uppercase tracking-[0.28em] text-bronzeLight">
          {{ t('expeditions.eyebrow') }}
        </p>
        <h1 class="mt-4 font-serif text-4xl leading-tight text-ivory md:text-6xl">
          {{ t('expeditions.title') }}
        </h1>
        <p class="mt-4 text-base leading-relaxed text-stone">
          {{ t('expeditions.subtitle') }}
        </p>
      </header>

      <!-- 三條山岳路線切換 -->
      <div class="mt-12 grid gap-4 md:grid-cols-3">
        <button
          v-for="(routeItem, idx) in EXPEDITION_ROUTES"
          :key="routeItem.id"
          type="button"
          :class="[
            'border p-6 text-left transition-all duration-300',
            expeditionsStore.activeRouteIndex === idx
              ? 'border-bronzeLight bg-charcoal text-ivory'
              : 'border-ivory/15 bg-obsidian text-stone hover:border-ivory/40 hover:text-ivory',
          ]"
          @click="expeditionsAction.selectRouteIndex(idx)"
        >
          <div class="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
            <span class="text-bronzeLight">{{ routeItem.code }}</span>
            <span>{{ t(routeItem.difficultyKey) }}</span>
          </div>
          <p class="mt-3 font-serif text-2xl text-ivory">{{ t(routeItem.titleKey) }}</p>
          <p class="mt-2 font-mono text-xs tabular-nums text-stone">
            {{ routeItem.distanceKm }} · {{ routeItem.elevationGainM }} · {{ routeItem.durationHours }}
          </p>
        </button>
      </div>

      <!-- 當前路線詳細資訊與海拔剖面圖 -->
      <div class="mt-10 grid gap-10 border border-ivory/15 bg-charcoal p-6 lg:grid-cols-12 md:p-10">
        <div class="aspect-[4/3] overflow-hidden bg-obsidian lg:col-span-5">
          <img
            :src="expeditionsStore.activeRoute.image"
            :alt="t(expeditionsStore.activeRoute.titleKey)"
            fetchpriority="high"
            decoding="async"
            class="h-full w-full object-cover"
          />
        </div>

        <div class="flex flex-col justify-between space-y-6 lg:col-span-7">
          <div>
            <div class="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-bronzeLight">
              <Mountain class="h-4 w-4" />
              <span>{{ t(expeditionsStore.activeRoute.seasonKey) }}</span>
              <span>·</span>
              <span>{{ t(expeditionsStore.activeRoute.difficultyKey) }}</span>
            </div>

            <h2 class="mt-4 font-serif text-3xl text-ivory md:text-4xl">
              {{ t(expeditionsStore.activeRoute.titleKey) }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-stone md:text-base">
              {{ t(expeditionsStore.activeRoute.summaryKey) }}
            </p>

            <div class="mt-6 grid grid-cols-3 gap-4 border-y border-ivory/15 py-5">
              <div>
                <p class="text-[11px] uppercase tracking-[0.18em] text-stone">
                  {{ t('expeditions.distanceLabel') }}
                </p>
                <p class="mt-1 font-mono text-lg tabular-nums text-ivory">{{ expeditionsStore.activeRoute.distanceKm }}</p>
              </div>
              <div>
                <p class="text-[11px] uppercase tracking-[0.18em] text-stone">
                  {{ t('expeditions.gainLabel') }}
                </p>
                <p class="mt-1 font-mono text-lg tabular-nums text-ivory">{{ expeditionsStore.activeRoute.elevationGainM }}</p>
              </div>
              <div>
                <p class="text-[11px] uppercase tracking-[0.18em] text-stone">
                  {{ t('expeditions.durationLabel') }}
                </p>
                <p class="mt-1 font-mono text-lg tabular-nums text-ivory">{{ expeditionsStore.activeRoute.durationHours }}</p>
              </div>
            </div>
          </div>

          <!-- 互動海拔剖面圖 SVG -->
          <div class="border border-ivory/10 bg-obsidian/70 p-5">
            <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-stone">
              {{ t('expeditions.elevationProfileTitle') }}
            </p>
            <svg viewBox="0 0 600 215" class="mt-3 w-full" aria-hidden="true">
              <polyline
                :points="expeditionsStore.polylineString"
                fill="none"
                stroke="#A68962"
                stroke-width="2"
              />
              <g v-for="pt in expeditionsStore.elevationPoints" :key="pt.labelKey">
                <line
                  :x1="pt.x"
                  :y1="pt.y"
                  :x2="pt.x"
                  y2="185"
                  stroke="rgba(242,237,228,0.12)"
                  stroke-dasharray="3 4"
                />
                <circle :cx="pt.x" :cy="pt.y" r="5" fill="#F2EDE4" stroke="#A68962" stroke-width="2" />
                <text
                  :x="pt.x"
                  :y="pt.y - 12"
                  text-anchor="middle"
                  fill="#C4AA85"
                  font-size="11"
                  font-family="JetBrains Mono, monospace"
                >
                  {{ pt.elevationM }}m
                </text>
                <text
                  :x="pt.x"
                  y="204"
                  text-anchor="middle"
                  fill="#A9A093"
                  font-size="11"
                >
                  {{ t(pt.labelKey) }}
                </text>
              </g>
            </svg>
          </div>

          <div>
            <button
              type="button"
              class="inline-flex items-center gap-3 rounded-full bg-ivory px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-sand"
              @click="expeditionsAction.bookRoute(t(expeditionsStore.activeRoute.titleKey))"
            >
              <span>{{ t('expeditions.bookRoute') }}</span>
              <ArrowUpRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
