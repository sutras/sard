<template>
  <div class="flex flex-col gap-3">
    <s-tabs ref="tabsRef" v-model="active" :options="options" line-driven></s-tabs>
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
          {{ item.label }}
        </div>
      </s-swiper-item>
    </s-swiper>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { type TabProps, type TabsExpose } from 'sard'

const active = ref(0)
const options = ref<TabProps[]>([
  { label: '运行参数', value: 0 },
  { label: '报警记录', value: 1 },
  { label: '点检记录', value: 2 },
])

const tabsRef = useTemplateRef<TabsExpose>('tabsRef')

const onTransition = ({ progress }: { progress: number }) => {
  tabsRef.value?.setLineProgress(progress)
}

const onAnimationFinish = ({ current }: { current: number }) => {
  tabsRef.value?.settleLine(current)
}
</script>
