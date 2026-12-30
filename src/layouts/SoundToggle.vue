<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { SOUND_WAVE_BARS } from '@/core/data/layoutVisualData'
import { useAmbientAudio } from '@/core/motion/useAmbientAudio'

withDefaults(
  defineProps<{
    isCompact?: boolean
    isLightSurface?: boolean
  }>(),
  {
    isCompact: false,
    isLightSurface: false,
  }
)

const { t } = useI18n()
const { isAudioEnabled, toggleAmbientAudio } = useAmbientAudio()
</script>

<template>
  <button
    type="button"
    :class="[
      'inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition-all duration-300 whitespace-nowrap',
      isCompact ? 'h-8 w-8' : 'px-3 py-1.5 text-[11px] uppercase tracking-[0.16em]',
      isLightSurface
        ? 'border-ink/25 text-ink hover:border-ink'
        : 'border-ivory/25 text-ivory hover:border-bronzeLight',
    ]"
    :aria-label="isAudioEnabled ? t('footer.soundOn') : t('footer.soundOff')"
    :aria-pressed="isAudioEnabled"
    :title="isAudioEnabled ? t('footer.soundOn') : t('footer.soundOff')"
    @click="toggleAmbientAudio"
  >
    <span class="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
      <span
        v-for="bar in SOUND_WAVE_BARS"
        :key="bar.id"
        :class="[
          'w-[2px] transition-all duration-300',
          isLightSurface ? 'bg-ink' : 'bg-bronzeLight',
          isAudioEnabled ? 'animate-pulse' : 'h-[3px] opacity-45',
        ]"
        :style="
          isAudioEnabled
            ? { height: `${bar.heightPx}px`, animationDelay: bar.delay }
            : undefined
        "
      />
    </span>
    <span v-if="!isCompact" class="hidden xl:inline">
      {{ isAudioEnabled ? t('footer.soundOn') : t('footer.soundOff') }}
    </span>
  </button>
</template>
