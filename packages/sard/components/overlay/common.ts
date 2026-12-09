import { type DefaultProps } from '../config'

export interface OverlayProps {
  visible?: boolean
  zIndex?: number
  background?: string
  transparent?: boolean
  appear?: boolean
}

export const defaultOverlayProps: DefaultProps<OverlayProps> = {
  appear: true,
}

export interface OverlaySlots {
  default?(props: Record<string, never>): any
}

export interface OverlayEmits {
  (e: 'click', event: MouseEvent): void
}
