<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from 'lucide-vue-next'
import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'

const { t } = useI18n()
const inquiryAction = useInquiryAction()
</script>

<template>
  <section
    data-header-theme="dark"
    class="relative flex min-h-[72vh] items-center justify-center overflow-hidden px-6 py-24"
  >
    <img
      src="/images/stay-cloud-pavilion.jpg"
      alt="Monterra twilight mountain pavilion"
      loading="lazy"
      decoding="async"
      class="absolute inset-0 h-full w-full object-cover brightness-[1.08]"
    />
    <div class="absolute inset-0 bg-charcoal/30" />

    <div
      class="relative z-10 w-full max-w-lg rotate-[-1.2deg] border border-ink/15 bg-sand px-8 py-12 text-center text-ink shadow-2xl transition-transform duration-700 ease-editorial-out hover:rotate-0 md:px-14 md:py-16"
    >
      <p class="font-tech text-[11px] uppercase tracking-[0.28em] text-inkMuted">
        {{ t('cta.eyebrow') }}
      </p>
      <h2 data-reveal="heading" class="mt-4 font-serif text-3xl leading-tight text-ink md:text-5xl">
        {{ t('cta.title') }}
      </h2>

      <button
        type="button"
        class="btn-morph-solid mt-8 text-ivory"
        style="--btn-bg: #1e2d27"
        @click="inquiryAction.openInquiry()"
      >
        <span>{{ t('cta.button') }}</span>
        <ArrowUpRight class="h-3.5 w-3.5" />
      </button>

      <div
        class="mt-10 flex items-center justify-between border-t border-dashed border-ink/25 pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-inkMuted tabular-nums"
      >
        <span>MT · MONTERRA</span>
        <span>{{ t('cta.stamp') }}</span>
      </div>
    </div>
  </section>
</template>
