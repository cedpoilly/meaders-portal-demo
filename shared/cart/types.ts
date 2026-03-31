import type { ProductVariant } from '~~/shared/catalog/types'

export interface CartItem {
  id: string
  productId: string
  productName: string
  variant: ProductVariant
  quantity: number
}

export interface CartTotals {
  subtotal: number
  total: number
}

export interface CartSnapshot {
  id: string
  items: CartItem[]
  totals: CartTotals
}
