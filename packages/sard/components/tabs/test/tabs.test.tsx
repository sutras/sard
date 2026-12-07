import { describe, expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

import Tabs from '../tabs.vue'
import Tab from '../tab.vue'

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!globalThis.ResizeObserver) {
  ;(globalThis as any).ResizeObserver = ResizeObserverMock
}

if (!HTMLElement.prototype.scrollTo) {
  HTMLElement.prototype.scrollTo = () => {}
}

function rect(left: number, width: number) {
  return {
    x: left,
    y: 0,
    left,
    top: 0,
    right: left + width,
    bottom: 40,
    width,
    height: 40,
    toJSON() {},
  } as DOMRect
}

const options = [
  {
    label: '标签0',
    value: 0,
  },
  {
    label: '标签1',
    value: 1,
  },
  {
    label: '标签2',
    value: 2,
  },
]

describe('Tabs', () => {
  test('basic', async () => {
    const wrapper = mount(<Tabs options={options} modelValue={0} />)

    const tabs = wrapper.findAll('.s-tabs__tab')

    expect(tabs[1].text()).toBe('标签1')
    expect(tabs[0].classes()).toContain('is-active')
    expect(wrapper.find('.s-tabs__line').exists()).toBe(true)

    await tabs[2].trigger('click')

    expect(wrapper.emitted('change')).toEqual([[2]])
    expect(wrapper.emitted('update:modelValue')).toEqual([[2]])

    await wrapper.setProps({ modelValue: 2 })
    expect(wrapper.findAll('.s-tabs__tab')[2].classes()).toContain('is-active')
  })

  test('keeps CSS transition for line by default', async () => {
    const wrapper = mount(<Tabs options={options} modelValue={0} />)
    await nextTick()

    await wrapper.setProps({ modelValue: 1 })
    await nextTick()

    expect(wrapper.find('.s-tabs__line').attributes('style')).not.toContain(
      'transition-duration: 0s',
    )
  })

  test('interpolates line between tabs by progress in line-driven mode', async () => {
    const wrapper = mount(<Tabs lineDriven options={options} modelValue={0} />)
    await nextTick()

    wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
    wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
      tab.element.getBoundingClientRect = () => rect(index * 100, 100)
    })

    const vm = wrapper.vm as any
    const line = wrapper.find('.s-tabs__line')

    vm.setLineProgress(0.5)
    await nextTick()
    expect(line.attributes('style')).toContain('--offset: 100px')
    expect(line.attributes('style')).toContain('transition-duration: 0s')

    vm.setLineProgress(1.25)
    await nextTick()
    expect(line.attributes('style')).toContain('--offset: 175px')

    vm.settleLine(2)
    await nextTick()
    expect(line.attributes('style')).toContain('--offset: 250px')
    expect(line.attributes('style')).toContain('transition-duration: 0s')
  })

  test('measures line offset from the inline-start edge in RTL', async () => {
    document.documentElement.dir = 'rtl'
    try {
      const wrapper = mount(<Tabs options={options} modelValue={1} />)
      await nextTick()

      wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
      wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
        tab.element.getBoundingClientRect = () => rect(index * 100, 100)
      })

      await wrapper.setProps({ modelValue: 0 })
      await nextTick()

      // RTL 下 tab0 在最右，中心距容器右侧 = 300 - 100 + 50 = 250
      expect(wrapper.find('.s-tabs__line').attributes('style')).toContain('--offset: 250px')
    } finally {
      document.documentElement.dir = 'ltr'
    }
  })

  test('stretches line width at mid progress and resets on settle', async () => {
    const wrapper = mount(<Tabs lineDriven options={options} modelValue={0} />)
    await nextTick()

    wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
    wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
      tab.element.getBoundingClientRect = () => rect(index * 100, 100)
    })

    const vm = wrapper.vm as any
    const line = wrapper.find('.s-tabs__line')

    vm.setLineProgress(0.5)
    await nextTick()
    expect(line.attributes('style')).toContain('width: 85px')

    vm.settleLine(0)
    await nextTick()
    expect(line.attributes('style')).not.toContain('width:')
  })

  test('line-stretch-ratio controls the maximum stretch', async () => {
    const wrapper = mount(
      <Tabs lineDriven lineStretchRatio={0.4} options={options} modelValue={0} />,
    )
    await nextTick()

    wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
    wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
      tab.element.getBoundingClientRect = () => rect(index * 100, 100)
    })

    const vm = wrapper.vm as any
    vm.setLineProgress(0.5)
    await nextTick()

    // 基础宽 40 + 间距 60 × 0.4 = 64px
    expect(wrapper.find('.s-tabs__line').attributes('style')).toContain('width: 64px')
  })

  test('line-stretch=false keeps line width unchanged', async () => {
    const wrapper = mount(<Tabs lineDriven lineStretch={false} options={options} modelValue={0} />)
    await nextTick()

    wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
    wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
      tab.element.getBoundingClientRect = () => rect(index * 100, 100)
    })

    const vm = wrapper.vm as any
    vm.setLineProgress(0.5)
    await nextTick()

    expect(wrapper.find('.s-tabs__line').attributes('style')).not.toContain('width:')
  })

  test('settleLine resolves index independently of tab value', async () => {
    const stringOptions = [
      { label: 'a', value: 'alpha' },
      { label: 'b', value: 'beta' },
      { label: 'c', value: 'gamma' },
    ]
    const wrapper = mount(<Tabs lineDriven options={stringOptions} modelValue="alpha" />)
    await nextTick()

    wrapper.find('.s-tabs__wrapper').element.getBoundingClientRect = () => rect(0, 300)
    wrapper.findAll('.s-tabs__tab').forEach((tab, index) => {
      tab.element.getBoundingClientRect = () => rect(index * 100, 100)
    })

    const vm = wrapper.vm as any
    vm.settleLine(2)
    await nextTick()

    expect(wrapper.find('.s-tabs__line').attributes('style')).toContain('--offset: 250px')
  })

  test('scrollable', async () => {
    const wrapper = mount(
      <Tabs
        options={Array.from({ length: 10 }, (_, index) => ({
          label: `标签${index}`,
          value: index,
        }))}
        modelValue={0}
        scrollable
      />,
    )

    expect(wrapper.classes()).toContain('s-tabs--scrollable')
  })

  test('disabled', async () => {
    const wrapper = mount(
      <Tabs
        modelValue={0}
        options={[
          {
            label: '标签0',
            value: 0,
          },
          {
            label: '标签1',
            value: 1,
            disabled: true,
          },
          {
            label: '标签2',
            value: 2,
          },
        ]}
      />,
    )

    const disabledTab = wrapper.findAll('.s-tabs__tab')[1]

    expect(disabledTab.classes()).toContain('is-disabled')

    await disabledTab.trigger('click')

    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('pill', async () => {
    const wrapper = mount(
      <Tabs
        type="pill"
        modelValue={0}
        options={Array.from({ length: 10 }, (_, index) => ({
          label: `标签${index}`,
          value: index,
        }))}
      />,
    )

    expect(wrapper.classes()).toContain('s-tabs--pill')
    expect(wrapper.find('.s-tabs__line').exists()).toBe(false)
  })

  test('custom', async () => {
    const wrapper = mount(
      <Tabs modelValue="0">
        <Tab value="0">
          <div class="content">内容1</div>
        </Tab>
        <Tab value="1">
          <div class="content">内容2</div>
        </Tab>
      </Tabs>,
    )

    expect(wrapper.findAll('.s-tabs__tab')[0].find('.content').text()).toBe('内容1')
    expect(wrapper.findAll('.s-tabs__tab')[1].find('.content').text()).toBe('内容2')
  })
})
