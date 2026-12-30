<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'
import { EXPERIENCES_WALL } from '@/core/data/experiencesCatalog'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import ParallaxFrame from '@/components/visual/ParallaxFrame.vue'
import { EXPERIENCE_STACK_CLASSES } from './experiencesWallConstants'
import { useExperiencesWallMotion } from './useExperiencesWallMotion'

const { t } = useI18n()
const router = useRouter()
const experienceStore = useExperienceStore()
const wallRef = ref<HTMLElement | null>(null)

useExperiencesWallMotion(wallRef)
</script>

<template>
  <section
    ref="wallRef"
    data-header-theme="light"
    class="relative overflow-hidden bg-sand px-6 py-24 text-ink md:px-12 md:py-36"
  >
    <div class="mx-auto max-w-[1360px]">
      <div class="mb-6 h-px w-full bg-pineInk/15" data-reveal="line" />

      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2
          data-reveal="heading"
          class="font-serif text-[clamp(2.1rem,4.5vw,3.9rem)] leading-[1.12] text-ink [text-wrap:balance]"
        >
          {{ t('experiences.title') }}
        </h2>
        <span class="font-tech text-[11px] uppercase tracking-[0.28em] text-inkMuted">
          01 — 06
        </span>
      </div>

      <!-- 12 欄負邊距疊牌陣列：捲動時由大斜角平滑轉正並帶 Z-index 景深疊層 -->
      <div class="mt-20 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-x-8 md:gap-y-10">
        <article
          v-for="(card, index) in EXPERIENCES_WALL"
          :key="card.id"
          role="button"
          tabindex="0"
          :class="[
            'experience-stack-card group relative cursor-pointer will-change-transform hover:z-30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze',
            EXPERIENCE_STACK_CLASSES[index % EXPERIENCE_STACK_CLASSES.length],
          ]"
          @click="experienceStore.navigateWithCurtain(router, card.targetRoute)"
          @keydown.enter="experienceStore.navigateWithCurtain(router, card.targetRoute)"
          @keydown.space.prevent="experienceStore.navigateWithCurtain(router, card.targetRoute)"
        >
          <div
            class="overflow-hidden border border-pineInk/15 bg-linen p-3 shadow-2xl shadow-pineInk/10 transition-shadow duration-500 group-hover:shadow-pineInk/20"
          >
            <ParallaxFrame
              :src="card.image"
              :alt="t(card.titleKey)"
              :aspect-class="card.aspectClass"
            />
            <div class="flex items-center justify-between px-2 pb-2 pt-4">
              <div class="flex items-baseline gap-3">
                <span class="font-tech text-[11px] tabular-nums text-bronze">
                  {{ card.indexLabel }}
                </span>
                <h3 class="font-serif text-xl text-ink md:text-2xl">
                  {{ t(card.titleKey) }}
                </h3>
              </div>
              <ArrowUpRight
                class="h-4 w-4 shrink-0 text-inkMuted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
              />
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
