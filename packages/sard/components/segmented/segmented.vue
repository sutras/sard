<template>
  <div :class="segmentedClass">
    <div :class="bem.e('wrapper')">
      <div :class="bem.e('pointer')" :style="pointerStyle"></div>
      <slot>
        <SegmentedItem
          v-for="(option, i) in convertedOptions"
          :key="i"
          :value="option.value"
          :label="option.label"
          :disabled="option.disabled"
        />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, reactive, ref, toRef, watch } from 'vue'
import { createBem, isPrimitive } from '../../utils'
import {
  type SegmentedProps,
  type SegmentedSlots,
  type SegmentedEmits,
  type SegmentedExpose,
  type SegmentedContext,
  defaultSegmentedProps,
  segmentedContextKey,
} from './common'
import SegmentedItem from './segmented-item.vue'
import { useFormItemContext } from '../form'
import { useOptionKeys } from '../../use'

const props = withDefaults(defineProps<SegmentedProps>(), defaultSegmentedProps)

defineSlots<SegmentedSlots>()

const emit = defineEmits<SegmentedEmits>()

const bem = createBem('segmented')

const { getLabel, getValue, getDisabled } = useOptionKeys(props)

const formItemContext = useFormItemContext()

const innerValue = ref(props.modelValue)

watch(
  () => props.modelValue,
  () => {
    innerValue.value = props.modelValue

    if (props.validateEvent) {
      formItemContext?.onChange()
    }
  },
)

const convertedOptions = computed(() => {
  return (props.options || []).map((option) => {
    return isPrimitive(option)
      ? {
          label: option,
          value: option,
        }
      : {
          label: getLabel(option),
          value: getValue(option),
          disabled: getDisabled(option),
        }
  })
})

const currentIndex = computed(() => {
  return convertedOptions.value.findIndex((option) => option.value === innerValue.value)
})

const optionsCount = computed(() => convertedOptions.value.length)

const toggle: SegmentedContext['toggle'] = (value) => {
  if (value !== innerValue.value) {
    innerValue.value = value
    emit('update:modelValue', value)
    emit('change', value)
  }
}

provide(
  segmentedContextKey,
  reactive({
    disabled: toRef(() => props.disabled),
    readonly: toRef(() => props.readonly),
    size: toRef(() => props.size),
    shape: toRef(() => props.shape),
    ellipsis: toRef(() => props.ellipsis),
    value: innerValue,
    toggle,
  }),
)

// ============================ style ============================

const segmentedClass = computed(() => {
  return [bem.b(), bem.m(props.size), bem.m(props.direction), bem.m(props.shape)]
})

const drivenProgress = ref<number | null>(null)
const isSettled = ref(false)

const setPointerProgress = (progress: number) => {
  if (!props.pointerDriven) return
  const count = optionsCount.value
  if (count === 0) return
  drivenProgress.value = Math.max(Math.min(progress, count - 1), 0)
  isSettled.value = false
}

const settlePointer = (index?: number) => {
  if (!props.pointerDriven) return
  drivenProgress.value =
    index === undefined ? currentIndex.value : Math.max(Math.min(index, optionsCount.value - 1), 0)
  isSettled.value = true
}

const pointerStyle = computed(() => {
  const isHorizontal = props.direction === 'horizontal'
  const sizeKey = isHorizontal ? 'width' : 'height'
  const count = optionsCount.value

  if (drivenProgress.value === null || count === 0) {
    return {
      [sizeKey]: (1 / count) * 100 + '%',
      '--offset': `${currentIndex.value * 100}%`,
    }
  }

  const progress = drivenProgress.value
  const fraction = progress - Math.floor(progress)
  const stretch =
    props.pointerStretch && !isSettled.value
      ? props.pointerStretchRatio * Math.sin(Math.PI * fraction)
      : 0
  const span = 1 + stretch
  const offset = (progress - stretch / 2) / span

  return {
    [sizeKey]: (span / count) * 100 + '%',
    '--offset': `${offset * 100}%`,
    transitionDuration: '0s',
  }
})

defineExpose<SegmentedExpose>({ setPointerProgress, settlePointer })
</script>
