<template>
  <div class="flex flex-col gap-3">
    <s-segmented ref="segmentedRef" v-model="active" :options="options" pointer-driven />
    <s-swiper
      v-model="active"
      :speed="300"
      @transition="onTransition"
      @animationfinish="onAnimationFinish"
    >
      <s-swiper-item v-for="(item, index) in options" :key="index">
        <div
          class="flex h-full w-full items-center justify-center text-2xl text-white"
          :style="{ background: 'var(--s-color-primary)' }"
        >
          {{ item }}
        </div>
      </s-swiper-item>
    </s-swiper>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { type SegmentedExpose } from 'sard'

const active = ref(0)
const options = [0, 1, 2]

const segmentedRef = useTemplateRef<SegmentedExpose>('segmentedRef')

const onTransition = ({ progress }: { progress: number }) => {
  segmentedRef.value?.setPointerProgress(progress)
}

const onAnimationFinish = ({ current }: { current: number }) => {
  segmentedRef.value?.settlePointer(current)
}
</script>
