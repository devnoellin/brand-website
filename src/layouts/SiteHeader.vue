<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useSiteHeader } from '@/layouts/useSiteHeader'
import WovenBrandMark from '@/layouts/WovenBrandMark.vue'
import SoundToggle from '@/layouts/SoundToggle.vue'

const { t } = useI18n()
const {
  isHeaderHidden,
  isMenuOpen,
  isLightBar,
  headerSurfaceClass,
  handleToggleLocale,
  handleNavigate,
  handleToggleMenu,
  handleOpenInquiry,
} = useSiteHeader()
</script>

<template>
  <header
    :class="[
      'fixed inset-x-0 top-0 z-50 h-[72px] transition-all duration-500 ease-editorial',
      isHeaderHidden && !isMenuOpen ? '-translate-y-full' : 'translate-y-0',
      isLightBar ? 'text-ink' : 'text-ivory',
      headerSurfaceClass,
    ]"
  >
    <div class="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-4 md:px-10">
      <!-- 左側：選單按鈕與桌機快捷連結 -->
      <div class="flex shrink-0 items-center gap-5">
        <button
          type="button"
          class="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xs font-medium uppercase tracking-[0.2em]"
          @click="handleToggleMenu"
        >
          <span class="flex w-4 flex-col gap-1.5 sm:w-5">
            <span
              :class="[
                'block h-[1px] w-full bg-current transition-transform duration-300',
                isMenuOpen ? 'translate-y-[3.5px] rotate-45' : '',
              ]"
            />
            <span
              :class="[
                'block h-[1px] w-full bg-current transition-transform duration-300',
                isMenuOpen ? '-translate-y-[3.5px] -rotate-45' : '',
              ]"
            />
          </span>
          <span class="hidden sm:inline">
            {{ isMenuOpen ? t('nav.close') : t('nav.menu') }}
          </span>
        </button>

        <nav class="hidden items-center gap-6 lg:flex" aria-label="Primary">
          <button
            type="button"
            class="editorial-link whitespace-nowrap text-xs uppercase tracking-[0.2em] opacity-85 hover:opacity-100"
            @click="handleNavigate('/stays')"
          >
            {{ t('nav.stays') }}
          </button>
          <button
            type="button"
            class="editorial-link whitespace-nowrap text-xs uppercase tracking-[0.2em] opacity-85 hover:opacity-100"
            @click="handleNavigate('/expeditions')"
          >
            {{ t('nav.expeditions') }}
          </button>
        </nav>
      </div>

      <!-- 中央：編織品牌標誌 -->
      <button
        type="button"
        class="shrink-0 whitespace-nowrap transition-opacity duration-300 hover:opacity-80"
        aria-label="MONTERRA Home"
        @click="handleNavigate('/')"
      >
        <WovenBrandMark is-compact />
      </button>

      <!-- 右側：旅誌、環境音、語系切換與行旅預約 -->
      <div class="flex shrink-0 items-center gap-2.5 md:gap-5">
        <button
          type="button"
          class="editorial-link hidden whitespace-nowrap text-xs uppercase tracking-[0.2em] opacity-85 hover:opacity-100 lg:inline-flex"
          @click="handleNavigate('/journal')"
        >
          {{ t('nav.journal') }}
        </button>

        <SoundToggle is-compact :is-light-surface="isLightBar" class="hidden sm:inline-flex" />

        <button
          type="button"
          class="shrink-0 whitespace-nowrap font-mono text-xs uppercase tracking-[0.16em] opacity-80 transition-opacity hover:opacity-100"
          @click="handleToggleLocale"
        >
          {{ t('nav.switchLang') }}
        </button>

        <button
          type="button"
          :class="[
            'shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-all duration-300 md:px-5 md:py-2',
            isLightBar
              ? 'border-ink/40 bg-ink text-ivory hover:bg-charcoal'
              : 'border-ivory/40 bg-ivory/10 text-ivory hover:bg-ivory hover:text-obsidian',
          ]"
          @click="handleOpenInquiry"
        >
          {{ t('nav.reserve') }}
        </button>
      </div>
    </div>
  </header>
</template>
