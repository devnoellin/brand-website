<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import { destroyAppSmoothScroll, initAppSmoothScroll } from '@/layouts/useLayoutActions'
import PreloaderOverlay from '@/layouts/PreloaderOverlay.vue'
import SiteHeader from '@/layouts/SiteHeader.vue'
import MenuDrawer from '@/layouts/MenuDrawer.vue'
import InquiryDrawer from '@/modules/inquiry/InquiryDrawer.vue'
import SlatTransitionCurtain from '@/layouts/SlatTransitionCurtain.vue'
import SiteFooter from '@/layouts/SiteFooter.vue'

onMounted(() => {
  initAppSmoothScroll()
})

onUnmounted(() => {
  destroyAppSmoothScroll()
})
</script>

<template>
  <div class="relative min-h-screen bg-celadonMist text-ink">
    <div class="noise-overlay" aria-hidden="true" />
    <PreloaderOverlay />
    <SiteHeader />
    <MenuDrawer />
    <InquiryDrawer />
    <SlatTransitionCurtain />

    <main>
      <RouterView />
    </main>

    <SiteFooter />
  </div>
</template>
