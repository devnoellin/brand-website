<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from 'lucide-vue-next'
import { splitTextToTokens } from '@/core/motion/useSplitReveal'
import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'
import { usePrologueReveal } from './usePrologueReveal'

const { t, locale } = useI18n()
const inquiryAction = useInquiryAction()

const sectionRef = ref<HTMLElement | null>(null)
const tokenContainerRef = ref<HTMLElement | null>(null)

const tokens = computed(() => splitTextToTokens(t('prologue.statement')))

usePrologueReveal(sectionRef, tokenContainerRef, locale)
</script>

<template>
  <section
    id="prologue"
    ref="sectionRef"
    data-header-theme="light"
    class="relative overflow-hidden bg-celadonSoft px-6 py-28 text-ink md:px-12 md:py-44"
  >
    <div class="mx-auto max-w-5xl text-center">
      <div class="mx-auto mb-10 h-px w-full max-w-xs bg-pineInk/20" data-reveal="line" />

      <p class="font-tech text-[11px] uppercase tracking-[0.34em] text-bronze">
        {{ t('prologue.eyebrow') }}
      </p>

      <p
        ref="tokenContainerRef"
        class="mt-10 font-serif text-[clamp(1.75rem,3.6vw,3.35rem)] font-normal leading-[1.52] tracking-wide text-pineInk"
      >
        <span
          v-for="token in tokens"
          :key="token.id"
          :class="token.isWhitespace ? '' : 'split-token inline-block will-change-transform'"
        >
          {{ token.text }}
        </span>
      </p>

      <div class="mt-16 flex justify-center">
        <button
          type="button"
          class="btn-morph text-pineInk"
          @click="inquiryAction.openInquiry()"
        >
          <span>{{ t('prologue.action') }}</span>
          <ArrowUpRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </section>
</template>
