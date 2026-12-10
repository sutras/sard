<template>
  <teleport to="body">
    <Overlay
      v-if="rendered && overlay"
      :visible="visible"
      :z-index="zIndex"
      :background="background"
      :transparent="transparent"
      :style="overlayStyle"
      :class="overlayClass"
      :appear="appear"
      @click="onOverlayClick"
    />
    <Motion :name="motionName" :appear="appear" @visible-hook="onVisibleHook">
      <div v-show="visible" v-bind="$attrs" :class="popupClass" :style="popupStyle">
        <slot v-if="rendered"></slot>
      </div>
    </Motion>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { createBem } from '../../utils'
import { useLockScroll, useZIndex } from '../../use'
import Overlay from '../overlay/overlay.vue'
import {
  type PopupProps,
  type PopupSlots,
  type PopupEmits,
  defaultPopupProps,
  usePopupVisibleHookProvide,
  mapEffectMotion,
} from './common'
import Motion from '../motion/motion.vue'
import type { MotionHookName } from '../motion/common'
import { popupManager, type PopupItem } from './popup-manager.ts'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<PopupProps>(), defaultPopupProps)

defineSlots<PopupSlots>()

const emit = defineEmits<PopupEmits>()

const bem = createBem('popup')

const motionName = computed(() => {
  return mapEffectMotion[props.effect]
})

const [zIndex, increaseZIndex] = useZIndex()

const rendered = ref(props.visible || !props.lazy)

watch(
  () => props.visible,
  (visible) => {
    if (visible) rendered.value = true
  },
)

const callVisibleHook = usePopupVisibleHookProvide()

const onVisibleHook = (name: MotionHookName, el: Element) => {
  if (name === 'before-enter') {
    // NOTE: 加了 appear，即便 display: none 也会触发，因此要确保真的显示
    if (props.visible) {
      rendered.value = true
      increaseZIndex()
      if (props.closeOnBackPress) {
        popupManager.push(popupItem)
      }
    }
  } else if (name === 'after-leave') {
    if (props.destroyOnClose) {
      rendered.value = false
    }
    popupManager.remove(popupItem)
  }

  callVisibleHook(name)
  emit('visible-hook', name, el)
  emit(name as any, el)
}

const onOverlayClick = (event: MouseEvent) => {
  emit('overlay-click', event)

  if (props.overlayClosable) {
    emit('update:visible', false)
  }
}

useLockScroll(() => props.visible, props.lockScroll)

// ============================ back press ============================
const popupItem: PopupItem = {
  close: () => {
    emit('back-press')
    emit('update:visible', false)
  },
}

onUnmounted(() => {
  popupManager.remove(popupItem)
})

// ============================ style ============================
const popupClass = computed(() => {
  return [bem.b(), bem.m(props.effect)]
})

const popupStyle = computed(() => {
  return {
    zIndex: zIndex.value,
  }
})
</script>
