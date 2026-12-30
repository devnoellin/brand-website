<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

withDefaults(
  defineProps<{
    src: string
    alt: string
    aspectClass?: string
    hasHoverZoom?: boolean
  }>(),
  {
    aspectClass: 'aspect-[4/3]',
    hasHoverZoom: true,
  }
)

gsap.registerPlugin(ScrollTrigger)

const containerRef = ref<HTMLElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
let gsapContext: gsap.Context | null = null

onMounted(() => {
  if (!containerRef.value || !imageRef.value) {
    return
  }
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    return
  }

  gsapContext = gsap.context(() => {
    gsap.fromTo(
      imageRef.value,
      { yPercent: -6, scale: 1.14 },
      {
        yPercent: 6,
        scale: 1.14,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.value,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    )
  }, containerRef.value)
})

onUnmounted(() => {
  gsapContext?.revert()
})
</script>

<template>
  <div ref="containerRef" :class="['relative overflow-hidden bg-charcoal', aspectClass]">
    <img
      ref="imageRef"
      :src="src"
      :alt="alt"
      loading="lazy"
      decoding="async"
      :class="[
        'h-full w-full object-cover will-change-transform',
        hasHoverZoom
          ? 'transition-transform duration-700 ease-editorial-out group-hover:scale-[1.18]'
          : '',
      ]"
    />
  </div>
</template>
