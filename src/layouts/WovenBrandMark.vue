<script setup lang="ts">
import { useI18n } from 'vue-i18n'

withDefaults(
  defineProps<{
    isCompact?: boolean
    isSubtextVisible?: boolean
  }>(),
  {
    isCompact: false,
    isSubtextVisible: false,
  }
)

const { t } = useI18n()
</script>

<template>
  <span class="inline-flex items-center gap-2 select-none sm:gap-3">
    <svg
      :class="isCompact ? 'h-5 w-7 sm:h-6 sm:w-9' : 'h-8 w-12'"
      viewBox="0 0 64 40"
      fill="none"
      aria-hidden="true"
    >
      <!-- 編織豎條紋山稜印記（呼應 240 格直條檜木格柵建築語彙） -->
      <rect x="4" y="24" width="2.5" height="12" fill="currentColor" opacity="0.45" />
      <rect x="9" y="18" width="2.5" height="18" fill="currentColor" opacity="0.65" />
      <rect x="14" y="11" width="2.5" height="25" fill="currentColor" opacity="0.88" />
      <rect x="19" y="6" width="2.5" height="30" fill="currentColor" />
      <rect x="24" y="12" width="2.5" height="24" fill="currentColor" opacity="0.82" />
      <rect x="29" y="17" width="2.5" height="19" fill="currentColor" opacity="0.65" />
      <rect x="34" y="10" width="2.5" height="26" fill="currentColor" opacity="0.92" />
      <rect x="39" y="3" width="2.5" height="33" fill="currentColor" />
      <rect x="44" y="9" width="2.5" height="27" fill="currentColor" opacity="0.86" />
      <rect x="49" y="16" width="2.5" height="20" fill="currentColor" opacity="0.68" />
      <rect x="54" y="22" width="2.5" height="14" fill="currentColor" opacity="0.45" />
      <line x1="2" y1="38" x2="62" y2="38" stroke="currentColor" stroke-width="1" opacity="0.35" />
    </svg>
    <span class="flex flex-col leading-none">
      <span
        :class="
          isCompact
            ? 'font-display text-sm font-normal tracking-[0.26em] uppercase sm:text-base sm:tracking-[0.34em]'
            : 'font-display text-xl font-normal tracking-[0.36em] uppercase'
        "
      >
        MONTERRA
      </span>
      <span
        v-if="isSubtextVisible"
        class="mt-1 font-sans text-[10px] tracking-[0.26em] uppercase opacity-65"
      >
        {{ t('brand.subtext') }}
      </span>
    </span>
  </span>
</template>
