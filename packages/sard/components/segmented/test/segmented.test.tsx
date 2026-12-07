import { describe, expect, test } from 'vitest'
import { mount } from '@vue/test-utils'

import Segmented from '../segmented.vue'
import SegmentedItem from '../segmented-item.vue'

const options = ['Daily', 'Weekly', 'Monthly', 'Yearly']

const options2 = [
  {
    label: '首页',
    value: 'home',
    icon: 'house-door-fill',
  },
  {
    label: '购物车',
    value: 'card',
    icon: 'cart-fill',
  },
  {
    label: '消息',
    value: 'message',
    icon: 'chat-dots-fill',
  },
]

describe('Segmented', () => {
  test('Basic', async () => {
    const wrapper = mount(<Segmented modelValue="Weekly" options={options}></Segmented>)

    expect(wrapper.find('.s-segmented__pointer').attributes().style).includes('width: 25%')
    expect(wrapper.find('.s-segmented__pointer').attributes().style).includes('--offset: 100%')

    await wrapper.setProps({
      modelValue: 'Monthly',
    })
    expect(wrapper.find('.s-segmented__pointer').attributes().style).includes('--offset: 200%')
  })

  test('pointer-driven interpolates position and stretches at mid progress', async () => {
    const wrapper = mount(
      <Segmented pointerDriven options={options} modelValue="Daily"></Segmented>,
    )
    await wrapper.vm.$nextTick()

    const vm = wrapper.vm as any
    const pointer = () => wrapper.find('.s-segmented__pointer').attributes().style!

    vm.setPointerProgress(1)
    await wrapper.vm.$nextTick()
    expect(pointer()).includes('width: 25%')
    expect(pointer()).includes('--offset: 100%')
    expect(pointer()).includes('transition-duration: 0s')

    // 1→2 中点：默认拉伸 0.4 格 → 宽度 1.4/4 = 35%，偏移按 (1.5 - 0.2)/1.4 补偿
    vm.setPointerProgress(1.5)
    await wrapper.vm.$nextTick()
    expect(pointer()).includes('width: 35%')
    const expectedOffset = ((1.5 - 0.2) / 1.4) * 100
    expect(pointer()).includes(`--offset: ${expectedOffset}%`)

    vm.settlePointer(2)
    await wrapper.vm.$nextTick()
    expect(pointer()).includes('width: 25%')
    expect(pointer()).includes('--offset: 200%')
  })

  test('pointer-stretch-ratio controls the maximum stretch', async () => {
    const wrapper = mount(
      <Segmented
        pointerDriven
        pointerStretchRatio={0.75}
        options={options}
        modelValue="Daily"
      ></Segmented>,
    )
    await wrapper.vm.$nextTick()

    const vm = wrapper.vm as any
    vm.setPointerProgress(1.5)
    await wrapper.vm.$nextTick()

    // 拉伸 0.75 格 → 宽度 1.75/4 = 43.75%，偏移按 (1.5 - 0.375)/1.75 补偿
    const style = wrapper.find('.s-segmented__pointer').attributes().style!
    expect(style).includes('width: 43.75%')
    expect(style).includes(`--offset: ${((1.5 - 0.375) / 1.75) * 100}%`)
  })

  test('pointer-stretch=false keeps single width while driven', async () => {
    const wrapper = mount(
      <Segmented
        pointerDriven
        pointerStretch={false}
        options={options}
        modelValue="Daily"
      ></Segmented>,
    )
    await wrapper.vm.$nextTick()

    const vm = wrapper.vm as any
    vm.setPointerProgress(1.5)
    await wrapper.vm.$nextTick()

    const style = wrapper.find('.s-segmented__pointer').attributes().style!
    expect(style).includes('width: 25%')
    expect(style).includes('--offset: 150%')
  })

  test('Direction', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options} direction="vertical"></Segmented>,
    )

    expect(wrapper.find('.s-segmented').classes()).includes('s-segmented--vertical')
  })

  test('Disabled', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options} direction="vertical" disabled></Segmented>,
    )

    expect(
      wrapper.findAll('.s-segmented-item').every((item) => item.classes().includes('is-disabled')),
    ).toBeTruthy()
  })

  test('Shape', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options} shape="round"></Segmented>,
    )

    expect(wrapper.find('.s-segmented').classes()).includes('s-segmented--round')
  })

  test('Size', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options} size="large"></Segmented>,
    )

    expect(wrapper.find('.s-segmented').classes()).includes('s-segmented--large')
  })

  test('Icon', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options2} size="large"></Segmented>,
    )

    expect(wrapper.find('.s-segmented-item:nth-child(2)').text()).toBe('首页')
    expect(wrapper.find('.s-segmented-item:nth-child(3)').text()).toBe('购物车')
    expect(wrapper.find('.s-segmented-item:nth-child(4)').text()).toBe('消息')
  })

  test('Custom', async () => {
    const wrapper = mount(
      <Segmented modelValue="Weekly" options={options2} size="large">
        {options2.map((option) => (
          <SegmentedItem>自定义{option.label}</SegmentedItem>
        ))}
      </Segmented>,
    )

    expect(wrapper.find('.s-segmented-item:nth-child(2)').text()).toBe('自定义首页')
    expect(wrapper.find('.s-segmented-item:nth-child(3)').text()).toBe('自定义购物车')
    expect(wrapper.find('.s-segmented-item:nth-child(4)').text()).toBe('自定义消息')
  })
})
