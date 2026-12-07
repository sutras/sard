---
title: Tabs
subtitle: 标签页
group: 导航组件
---

## 介绍

选项卡切换组件。

## 代码演示

### 基础使用

通过 `v-model:current` 绑定当前激活标签对应的索引值，默认情况下启用第一个标签。

<<< @demo/tabs/demo/Basic.vue

### 可滚动标签栏

设置 `scrollable` 后标签不再平分空间，并且可以实现水平滚动。

<<< @demo/tabs/demo/Scrollable.vue

### 禁用标签

禁用的标签无法手动选择。

<<< @demo/tabs/demo/Disabled.vue

### 药丸类型

设置 `type="pill"` 可以让标签显示为药丸风格。

<<< @demo/tabs/demo/Pill.vue

### 卡片类型

设置 `type="card"` 可以让标签显示为卡片风格。

<<< @demo/tabs/demo/Card.vue

### 自定义标签

除了通过 `options` 属性设置标签内容，还可以通过组件的方式自由地渲染任何内容。

<<< @demo/tabs/demo/CustomTab.vue

### 联动轮播

开启 `line-driven` 后，指示线不再自行做 CSS 过渡，改由 `setLineProgress` 与 `settleLine` 驱动。配合 `Swiper` 的 `transition` 和 `animationfinish` 事件，可以让指示线跟着手指和切换动画逐帧移动。`transition` 的 `progress` 是连续的下标（0、1、2……），指示线在相邻标签中心之间按比例插值，标签不等宽也能正确跟随；动画结束时用 `settleLine` 精确落位。两个方法都按**下标**定位，与标签的 `value` 无关。

`line-stretch` 开启时（默认开启），拖动过程中指示线会在两个标签中间被拉长，宽度按正弦曲线在基础宽度与标签间距之间插值。最大拉伸由 `line-stretch-ratio` 控制（默认 0.75，即最大拉到间距的 75%），传 0 即不形变；落位时恢复基础宽度。仅在 `line-driven` 模式下生效。

<<< @demo/tabs/demo/LinkSwiper.vue

## API

### TabsProps

| 属性               | 描述                         | 类型                       | 默认值 |
| ------------------ | ---------------------------- | -------------------------- | ------ |
| model-value        | 当前选中的标签的 `value`     | unknown                    | -      |
| options            | 标签项数组                   | TabProps[]                 | -      |
| type               | 标签类型                     | 'line' \| 'pill' \| 'card' | 'line' |
| scrollable         | 是否可滚动                   | boolean                    | false  |
| line-driven        | 指示线由外部通过暴露方法驱动 | boolean                    | false  |
| line-stretch       | 拖动时指示线是否形变         | boolean                    | true   |
| line-stretch-ratio | 指示线最大拉伸比例           | number                     | 0.75   |

### TabsSlots

| 插槽    | 描述           | 属性 |
| ------- | -------------- | ---- |
| default | 自定义默认内容 | -    |
| line    | 自定义线条内容 | -    |

### TabsEmits

| 事件              | 描述                     | 类型                       |
| ----------------- | ------------------------ | -------------------------- |
| update:modelValue | 当前激活的标签改变时触发 | `(value: unknown) => void` |
| change            | 当前激活的标签改变时触发 | `(value: unknown) => void` |

### TabsExpose

| 方法            | 描述                                               | 类型                         |
| --------------- | -------------------------------------------------- | ---------------------------- |
| setLineProgress | 按连续下标在相邻标签间插值移动指示线               | `(progress: number) => void` |
| settleLine      | 按标签下标重新测量并精确落位，省略时使用当前激活项 | `(index?: number) => void`   |

### TabProps

| 属性     | 描述         | 类型    | 默认值 |
| -------- | ------------ | ------- | ------ |
| label    | 标签页文本   | string  | -      |
| value    | 标签页值     | unknown | -      |
| disabled | 是否禁用标签 | boolean | false  |

### TabSlots

| 插槽    | 描述           | 属性 |
| ------- | -------------- | ---- |
| default | 自定义默认内容 | -    |

### TabEmits

| 事件  | 描述                         | 类型                          |
| ----- | ---------------------------- | ----------------------------- |
| click | 点击标签时触发，不论是否禁用 | `(event: MouseEvent) => void` |

## 主题定制

### 样式变量

| CSS 变量                          | 值                              |
| --------------------------------- | ------------------------------- |
| `--s-tabs-tab-height`             | `var(--s-content-height)`       |
| `--s-tabs-tab-font-size`          | `var(--s-font-size)`            |
| `--s-tabs-tab-line-height`        | `var(--s-line-height-snug)`     |
| `--s-tabs-tab-color`              | `var(--s-text-color-secondary)` |
| `--s-tabs-tab-color-active`       | `var(--s-text-color-emphasis)`  |
| `--s-tabs-tab-padding-x`          | `var(--s-size)`                 |
| `--s-tabs-pill-tab-height`        | `30px`                          |
| `--s-tabs-pill-tab-bg-current`    | `var(--s-color-primary)`        |
| `--s-tabs-pill-tab-color-current` | `var(--s-white)`                |
| `--s-tabs-card-tab-height`        | `30px`                          |
| `--s-tabs-card-color-primary`     | `var(--s-color-primary)`        |
| `--s-tabs-card-border-radius`     | `var(--s-border-radius)`        |
| `--s-tabs-line-width`             | `40px`                          |
| `--s-tabs-line-height`            | `3px`                           |
| `--s-tabs-line-bg`                | `var(--s-color-primary)`        |
| `--s-tabs-line-duration`          | `var(--s-duration)`             |
