<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { CheckCircle2, X } from 'lucide-vue-next'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useInquiryStore } from '@/modules/inquiry/useInquiryStore'
import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'

const { t } = useI18n()
const experienceStore = useExperienceStore()
const inquiryStore = useInquiryStore()
const inquiryAction = useInquiryAction()

onMounted(() => {
  inquiryAction.bindDrawerListeners()
})

onUnmounted(() => {
  inquiryAction.unbindDrawerListeners()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="experienceStore.isInquiryOpen"
      class="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-drawer-title"
    >
      <div
        aria-hidden="true"
        class="absolute inset-0 bg-obsidian/70 backdrop-blur-sm transition-opacity"
        @click="inquiryAction.closeInquiry()"
      />

      <div
        class="relative z-10 flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-sand px-7 py-8 text-ink shadow-2xl md:px-10 md:py-10"
      >
        <div>
          <div class="flex items-center justify-between border-b border-ink/15 pb-5">
            <span class="text-[11px] font-medium uppercase tracking-[0.24em] text-inkMuted">
              {{ t('inquiry.eyebrow') }}
            </span>
            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-ivory"
              :aria-label="t('nav.close')"
              @click="inquiryAction.closeInquiry()"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <div v-if="!inquiryStore.isSubmitted" class="mt-8">
            <h2 id="inquiry-drawer-title" class="font-serif text-3xl text-ink md:text-4xl">
              {{ t('inquiry.title') }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-inkMuted">
              {{ t('inquiry.subtitle') }}
            </p>

            <form
              class="mt-8 space-y-5"
              novalidate
              @submit.prevent="inquiryAction.submitInquiry(t('inquiry.errorRequired'))"
            >
              <div>
                <label class="block text-[11px] font-medium uppercase tracking-[0.2em] text-inkMuted">
                  {{ t('inquiry.nameLabel') }}
                </label>
                <input
                  v-model="inquiryStore.formState.guestName"
                  type="text"
                  :placeholder="t('inquiry.namePlaceholder')"
                  class="mt-2 w-full border-b border-ink/25 bg-transparent py-2.5 text-sm text-ink placeholder:text-inkMuted/60 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                />
              </div>

              <div>
                <label class="block text-[11px] font-medium uppercase tracking-[0.2em] text-inkMuted">
                  {{ t('inquiry.emailLabel') }}
                </label>
                <input
                  v-model="inquiryStore.formState.guestEmail"
                  type="email"
                  :placeholder="t('inquiry.emailPlaceholder')"
                  class="mt-2 w-full border-b border-ink/25 bg-transparent py-2.5 text-sm text-ink placeholder:text-inkMuted/60 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                />
              </div>

              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label class="block text-[11px] font-medium uppercase tracking-[0.2em] text-inkMuted">
                    {{ t('inquiry.seasonLabel') }}
                  </label>
                  <select
                    v-model="inquiryStore.formState.season"
                    class="mt-2 w-full border-b border-ink/25 bg-transparent py-2.5 text-sm text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                  >
                    <option value="summer">{{ t('inquiry.seasonSummer') }}</option>
                    <option value="winter">{{ t('inquiry.seasonWinter') }}</option>
                  </select>
                </div>

                <div>
                  <label class="block text-[11px] font-medium uppercase tracking-[0.2em] text-inkMuted">
                    {{ t('inquiry.guestsLabel') }}
                  </label>
                  <select
                    v-model="inquiryStore.formState.guestCount"
                    class="mt-2 w-full border-b border-ink/25 bg-transparent py-2.5 font-mono text-sm tabular-nums text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-medium uppercase tracking-[0.2em] text-inkMuted">
                  {{ t('inquiry.noteLabel') }}
                </label>
                <textarea
                  v-model="inquiryStore.formState.notes"
                  rows="3"
                  :placeholder="t('inquiry.notePlaceholder')"
                  class="mt-2 w-full resize-none border-b border-ink/25 bg-transparent py-2 text-sm text-ink placeholder:text-inkMuted/60 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                />
              </div>

              <p v-if="inquiryStore.validationError" class="text-xs font-medium text-danger">
                {{ inquiryStore.validationError }}
              </p>

              <button
                type="submit"
                class="mt-4 w-full rounded-full bg-obsidian py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-umber"
              >
                {{ t('inquiry.submit') }}
              </button>
            </form>
          </div>

          <div v-else class="mt-14 space-y-5">
            <CheckCircle2 class="h-10 w-10 text-moss" />
            <h3 class="font-serif text-3xl text-ink">
              {{ t('inquiry.successTitle') }}
            </h3>
            <p class="text-sm leading-relaxed text-inkMuted">
              {{ t('inquiry.successBody') }}
            </p>
            <button
              type="button"
              class="mt-6 rounded-full border border-ink px-6 py-3 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory"
              @click="inquiryAction.closeInquiry()"
            >
              {{ t('inquiry.closeDone') }}
            </button>
          </div>
        </div>

        <div class="mt-10 border-t border-ink/15 pt-5 text-xs text-inkMuted">
          <p class="font-mono tabular-nums">{{ t('footer.contactPhone') }}</p>
          <p class="mt-1">{{ t('footer.contactEmail') }}</p>
        </div>
      </div>
    </div>
  </Teleport>
</template>
