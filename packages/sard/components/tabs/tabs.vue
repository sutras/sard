<template>
  <div ref="scroll" :class="tabsClass">
    <div ref="wrapper" :class="bem.e('wrapper')">
      <slot>
        <Tab v-for="(item, index) in options" :key="index" v-bind="item" />
      </slot>
      <div
        v-if="type === 'line'"
        ref="lineEl"
        :class="bem.e('line')"
        :style="lineStyle"
        @transitionend="onLineTransitionEnd"
      >
        <slot name="line"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, provide, watch, reactive, useTemplateRef, useModel, onMounted } from 'vue'
import { createBem, scrollToTarget } from '../../utils'
import {
  type TabsProps,
  type TabsSlots,
  type TabsEmits,
  type TabsExpose,
  tabContextKey,
  defaultTabsProps,
  type TabMember,
} from './common'
import Tab from './tab.vue'
import { useResizeObserver, useRtl } from '../../use'

const props = withDefaults(defineProps<TabsProps>(), defaultTabsProps)

defineSlots<TabsSlots>()

const emit = defineEmits<TabsEmits>()

const bem = createBem('tabs')

const innerValue = useModel(props, 'modelValue')

const members: TabMember[] = []

provide(
  tabContextKey,
  reactive({
    value: innerValue,
    addMember(member) {
      members.push(member)
    },
    removeMember(member) {
      const index = members.indexOf(member)
      if (index !== -1) {
        members.splice(index, 1)
      }
    },
    select(member) {
      if (innerValue.value !== member.value) {
        innerValue.value = member.value
        emit('change', member.value)
      }
    },
  }),
)

// ============================ line ============================

const lineLeft = ref(0)
const lineWidth = ref<number>()
const lineAnimated = ref(false)

const wrapperRef = useTemplateRef('wrapper')
const lineEl = useTemplateRef('lineEl')
const isRtl = useRtl()

let baseLineWidth: number | undefined

function getBaseLineWidth() {
  if (baseLineWidth !== undefined) return baseLineWidth
  if (!lineEl.value) return 40
  const value = parseFloat(getComputedStyle(lineEl.value).getPropertyValue('--s-tabs-line-width'))
  baseLineWidth = Number.isFinite(value) && value > 0 ? value : 40
  return baseLineWidth
}

function measureMemberCenter(member: TabMember) {
  if (!wrapperRef.value) return

  const tabRect = member.el.getBoundingClientRect()
  const wrapperRect = wrapperRef.value.getBoundingClientRect()
  return isRtl.value
    ? wrapperRect.right - tabRect.right + tabRect.width / 2
    : tabRect.left - wrapperRect.left + tabRect.width / 2
}

function measureLineLeft(value: unknown) {
  const member = members.find((item) => item.value === value)
  return member ? measureMemberCenter(member) : undefined
}

function resetLineWidth() {
  lineWidth.value = undefined
}

function updateLineLeft(animated?: boolean) {
  const left = measureLineLeft(innerValue.value)
  if (left === undefined) return

  lineLeft.value = left
  lineAnimated.value = !!animated
  resetLineWidth()
}

function setLineProgress(progress: number) {
  if (!props.lineDriven || members.length === 0) return

  const clamped = Math.max(Math.min(progress, members.length - 1), 0)
  const lower = Math.floor(clamped)
  const upper = Math.min(lower + 1, members.length - 1)
  const lowerLeft = measureMemberCenter(members[lower])
  const upperLeft = measureMemberCenter(members[upper])
  if (lowerLeft === undefined || upperLeft === undefined) return

  lineLeft.value = lowerLeft + (upperLeft - lowerLeft) * (clamped - lower)
  lineAnimated.value = false

  if (!props.lineStretch) {
    resetLineWidth()
    return
  }

  const base = getBaseLineWidth()
  const step = Math.abs(upperLeft - lowerLeft)
  const fraction = clamped - lower
  lineWidth.value = base + (step - base) * props.lineStretchRatio * Math.sin(Math.PI * fraction)
}

function settleLine(index?: number) {
  if (!props.lineDriven) return
  const member =
    index === undefined ? members.find((item) => item.value === innerValue.value) : members[index]
  if (!member) return

  const left = measureMemberCenter(member)
  if (left === undefined) return

  lineLeft.value = left
  lineAnimated.value = false
  resetLineWidth()
}

defineExpose<TabsExpose>({ setLineProgress, settleLine })

const onLineTransitionEnd = () => {
  lineAnimated.value = false
}

onMounted(() => {
  updateLineLeft(false)
})

watch(
  [innerValue, () => props.type, () => props.options, () => props.lineDriven],
  () => {
    if (props.type === 'line' && !props.lineDriven) {
      updateLineLeft(true)
    }
  },
  {
    flush: 'post',
  },
)

const wrapperSize = useResizeObserver(wrapperRef)

watch(
  () => wrapperSize.width,
  (width, oldWidth) => {
    if (Math.abs(width - oldWidth) > 1) {
      updateLineLeft(false)
    }
  },
)

watch(isRtl, () => updateLineLeft(false))

const lineStyle = computed(() => {
  return {
    '--offset': lineLeft.value + 'px',
    width: lineWidth.value === undefined ? undefined : lineWidth.value + 'px',
    transitionDuration: lineAnimated.value ? '' : '0s',
  }
})

// ============================ scroll ============================

const scrollRef = useTemplateRef('scroll')

const needScrollToTab = computed(() => {
  return props.type === 'line' || (props.type === 'pill' && props.scrollable)
})

const scrollToTab = (animated?: boolean) => {
  const member = members.find((item) => item.value === innerValue.value)
  if (!member) return

  scrollToTarget(scrollRef.value!, member.el, {
    animated,
    position: 'center',
  })
}

onMounted(() => {
  if (needScrollToTab.value) {
    scrollToTab(false)
  }
})

watch(
  [innerValue, () => props.type, () => props.options],
  () => {
    if (needScrollToTab.value) {
      scrollToTab(true)
    }
  },
  {
    flush: 'post',
  },
)

// ============================ style ============================
const tabsClass = computed(() => {
  return [bem.b(), bem.m(props.type), bem.m('scrollable', props.scrollable)]
})
</script>
