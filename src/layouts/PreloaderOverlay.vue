<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePreloaderSequence } from '@/layouts/usePreloaderSequence'
import WovenBrandMark from '@/layouts/WovenBrandMark.vue'

const { t } = useI18n()
const containerRef = ref<HTMLElement | null>(null)
const { isPreloaderVisible, progressPercent, formattedProgress, preloaderBars } =
  usePreloaderSequence(containerRef)
</script>

<template>
  <div
    v-if="isPreloaderVisible"
    ref="containerRef"
    class="mask-curtain fixed inset-0 z-[100] flex flex-col justify-between bg-linen px-6 py-8 text-ink md:px-14 md:py-12"
    style="--mask-y: 0%"
  >
    <div class="flex items-center justify-between text-[11px] uppercase tracking-[0.26em] text-inkMuted">
      <span>{{ t('preloader.eyebrow') }}</span>
      <span class="font-mono tabular-nums">{{ t('brand.coordinates') }}</span>
    </div>

    <div class="mx-auto flex max-w-2xl flex-col items-center text-center">
      <!-- 編織豎條山巒圖騰 -->
      <div class="mb-8 flex items-end gap-1.5" aria-hidden="true">
        <span
          v-for="bar in preloaderBars"
          :key="bar.id"
          class="w-1 bg-bronze transition-all duration-500"
          :style="{
            height: `${bar.heightPx}px`,
            opacity: progressPercent >= bar.thresholdPercent ? 0.9 : 0.22,
          }"
        />
      </div>

      <WovenBrandMark :is-subtext-visible="false" />

      <p class="mt-6 font-serif text-2xl font-normal tracking-wide text-ink md:text-4xl">
        {{ t('preloader.quote') }}
      </p>
      <p class="mt-3 text-xs tracking-[0.2em] text-inkMuted uppercase">
        {{ t('preloader.subtitle') }}
      </p>
    </div>

    <div class="flex items-end justify-between border-t border-ink/15 pt-5">
      <span class="text-xs tracking-[0.24em] text-inkMuted uppercase">
        {{ t('preloader.loading') }}
      </span>
      <span class="font-mono text-2xl tabular-nums text-ink md:text-3xl">
        {{ formattedProgress }}%
      </span>
    </div>
  </div>
</template>
