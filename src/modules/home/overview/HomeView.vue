<script setup lang="ts">
import { ref } from 'vue'
import HeroStage from '@/modules/home/hero/HeroStage.vue'
import Mountain3DStage from '@/modules/home/mountain3d/Mountain3DStage.vue'
import SlatCurtainBridge from './SlatCurtainBridge.vue'
import ExperiencesWallSection from '@/modules/expeditions/ExperiencesWallSection.vue'
import IntersectionStage from '@/modules/home/intersection/IntersectionStage.vue'
import LocationOverlapSection from '@/modules/home/location/LocationOverlapSection.vue'
import PrologueSection from '@/modules/home/prologue/PrologueSection.vue'
import SeasonsArcSection from '@/modules/home/seasons/SeasonsArcSection.vue'
import CtaBannerSection from '@/modules/inquiry/CtaBannerSection.vue'
import JournalPreviewSection from '@/modules/journal/list/JournalPreviewSection.vue'
import StaysShowcaseSection from '@/modules/stays/list/StaysShowcaseSection.vue'
import { useHomeLifecycle } from './useHomeLifecycle'

const homeRootRef = ref<HTMLElement | null>(null)

useHomeLifecycle(homeRootRef)
</script>

<template>
  <div ref="homeRootRef">
    <HeroStage />
    <PrologueSection />
    <Mountain3DStage />
    <IntersectionStage />
    <SlatCurtainBridge top-color="#DCE6DF" bottom-color="#E4ECE6" variant="mist" />
    <ExperiencesWallSection />
    <SlatCurtainBridge top-color="#E4ECE6" bottom-color="#1E2B26" variant="forest" />
    <LocationOverlapSection />
    <SeasonsArcSection />
    <SlatCurtainBridge top-color="#1E2B26" bottom-color="#EDF2EE" variant="mountains" />
    <StaysShowcaseSection />
    <JournalPreviewSection />
    <CtaBannerSection />
  </div>
</template>
