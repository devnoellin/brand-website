<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLenisState } from '@/core/motion/useLenisScroll'
import { useLayoutActions } from '@/layouts/useLayoutActions'
import AlpineSlatDioramaCanvas from '@/layouts/AlpineSlatDioramaCanvas.vue'

const { t } = useI18n()
const { scrollProgress } = useLenisState()
const { navigateTo, openInquiry } = useLayoutActions()
</script>

<template>
  <!-- 動態高山木柵版畫地平線 Footer（上方乾淨洞石資訊帶 + 下方無遮擋全景木柵山林藝術畫布） -->
  <footer
    data-header-theme="light"
    class="relative overflow-hidden bg-celadon text-pineInk"
  >
    <!-- 上半部：零遮擋極簡建築資訊與聯絡列 -->
    <div class="mx-auto max-w-[1440px] px-6 pb-8 pt-14 md:px-12 md:pt-16">
      <div class="flex flex-col justify-between gap-8 border-b border-pineInk/15 pb-8 md:flex-row md:items-end">
        <div class="space-y-1.5 text-xs uppercase tracking-[0.22em]">
          <p class="font-mono text-[11px] text-pineInk/65">{{ t('footer.locationTitle') }}</p>
          <p class="font-mono text-sm tabular-nums text-pineInk">
            {{ t('brand.coordinates') }} · {{ t('brand.elevation') }}
          </p>
        </div>

        <nav
          class="flex flex-wrap gap-6 text-xs uppercase tracking-[0.22em] text-pineInk"
          aria-label="Footer"
        >
          <button type="button" class="editorial-link" @click="navigateTo('/stays')">
            {{ t('nav.stays') }}
          </button>
          <button type="button" class="editorial-link" @click="navigateTo('/expeditions')">
            {{ t('nav.expeditions') }}
          </button>
          <button type="button" class="editorial-link" @click="navigateTo('/journal')">
            {{ t('nav.journal') }}
          </button>
        </nav>
      </div>

      <div class="mt-6 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <a
          :href="`tel:${t('footer.contactPhone')}`"
          class="editorial-link w-fit font-mono text-lg tracking-[0.14em] tabular-nums text-pineInk md:text-2xl"
        >
          {{ t('footer.contactPhone') }}
        </a>
        <button
          type="button"
          class="editorial-link w-fit font-mono text-sm uppercase tracking-[0.18em] text-pineInk md:text-xl"
          @click="openInquiry"
        >
          {{ t('footer.contactEmail') }}
        </button>
      </div>
    </div>

    <!-- 下半部：完整無遮擋的淺青綠高解析動態木柵高山實景畫布 -->
    <div class="relative h-[360px] w-full md:h-[440px]">
      <div class="absolute inset-0">
        <AlpineSlatDioramaCanvas is-compact :scroll-progress="scrollProgress" />
      </div>

      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-pineInk/85 via-pineInk/35 to-transparent px-6 pb-5 pt-10 md:px-12"
      >
        <div
          class="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-sand/95 sm:flex-row sm:items-center"
        >
          <span>{{ t('footer.rights') }}</span>
          <span>{{ t('cta.stamp') }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>
