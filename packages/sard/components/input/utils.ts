import type { HTMLAttributes, InputHTMLAttributes } from 'vue'
import { isObject } from '../../utils'
import type { InputAutoHeight, InputType } from './common'

export function resizeTextarea(el: HTMLTextAreaElement, autoHeight?: InputAutoHeight) {
  if (!autoHeight) return

  const scrollTop = window.scrollY
  el.style.height = 'auto'

  let height = el.scrollHeight
  if (isObject(autoHeight)) {
    const { maxHeight, minHeight } = autoHeight
    if (maxHeight !== undefined) {
      height = Math.min(height, maxHeight)
    }
    if (minHeight !== undefined) {
      height = Math.max(height, minHeight)
    }
  }

  if (height) {
    el.style.height = `${height}px`
    window.scrollTo({
      top: scrollTop,
      behavior: 'instant',
    })
  }
}

export function mapInputType(
  type: InputType,
  inputmode?: HTMLAttributes['inputmode'],
  enterkeyhint?: HTMLAttributes['enterkeyhint'],
): {
  type: InputHTMLAttributes['type']
  inputmode?: HTMLAttributes['inputmode']
  enterkeyhint?: HTMLAttributes['enterkeyhint']
} {
  // type="number" is weird in iOS, and can't prevent dot in Android
  // so use inputmode to set keyboard in modern browsers

  // 小数
  if (type === 'number') {
    type = 'text'
    inputmode ??= 'decimal'
  }

  // 整数
  if (type === 'digit') {
    type = 'tel'
    inputmode ??= 'numeric'
  }

  if (type === 'search') {
    inputmode ??= 'search'
    enterkeyhint ??= 'search'
  }

  return { type, inputmode, enterkeyhint }
}
