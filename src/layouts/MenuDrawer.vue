<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from 'lucide-vue-next'
import { useLayoutStore } from '@/layouts/useLayoutStore'
import { MENU_ITEMS, useLayoutActions } from '@/layouts/useLayoutActions'
import SoundToggle from '@/layouts/SoundToggle.vue'

const { t } = useI18n()
const layoutStore = useLayoutStore()
const drawerRef = ref<HTMLElement | null>(null)
const { isMenuOpen, navigateTo, selectMenuPreview, bindMenuDrawer, unbindMenuDrawer } =
  useLayoutActions()

onMounted(() => {
  bindMenuDrawer(drawerRef)
})

onUnmounted(() => {
  unbindMenuDrawer()
})
</script>

<template>
  <aside
    ref="drawerRef"
    role="dialog"
    :aria-modal="isMenuOpen ? 'true' : undefined"
    :aria-hidden="!isMenuOpen"
    class="mask-curtain pointer-events-none invisible fixed inset-0 z-40 flex flex-col justify-between bg-obsidian px-6 pb-10 pt-28 text-ivory md:px-14"
    style="--mask-y: 100%"
    aria-label="Full Screen Navigation"
  >
    <div class="mx-auto grid w-full max-w-[1360px] flex-1 items-center gap-12 lg:grid-cols-12">
      <!-- 左側：巨型襯線導覽連結 -->
      <nav class="flex flex-col divide-y divide-ivory/15 lg:col-span-7">
        <button
          v-for="item in MENU_ITEMS"
          :key="item.path"
          type="button"
          class="group flex items-baseline justify-between py-6 text-left transition-colors hover:text-bronzeLight"
          @mouseenter="selectMenuPreview(item.preview)"
          @focus="selectMenuPreview(item.preview)"
          @click="navigateTo(item.path)"
        >
          <span class="flex items-baseline gap-6">
            <span class="font-mono text-xs tabular-nums text-stone">{{ item.index }}</span>
            <span class="font-serif text-4xl font-normal tracking-wide md:text-6xl">
              {{ t(item.labelKey) }}
            </span>
          </span>
          <ArrowUpRight
            class="h-6 w-6 text-stone transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-bronzeLight"
          />
        </button>
      </nav>

      <!-- 右側：懸停動態預覽攝影框 -->
      <div class="hidden lg:col-span-5 lg:block">
        <div class="relative aspect-[4/5] overflow-hidden border border-ivory/15 bg-charcoal">
          <img
            :src="layoutStore.hoveredMenuPreview"
            alt="Monterra editorial preview"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover transition-all duration-700 ease-editorial-out"
          />
          <div
            class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent p-6"
          >
            <p class="font-mono text-[11px] uppercase tracking-[0.24em] text-bronzeLight">
              {{ t('brand.coordinates') }}
            </p>
            <p class="mt-1 text-sm text-ivory/90">{{ t('brand.tagline') }}</p>
          </div>
        </div>
      </div>
    </div>

    <div
      class="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-6 text-xs tracking-[0.18em] text-stone"
    >
      <span>{{ t('footer.locationAddress') }}</span>
      <div class="flex items-center gap-4">
        <SoundToggle />
        <span class="font-mono tabular-nums">{{ t('footer.contactPhone') }}</span>
      </div>
    </div>
  </aside>
</template>
