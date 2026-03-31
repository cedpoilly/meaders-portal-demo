import type { OrderListItem } from '~~/shared/orders/types'

export interface AdminOverview {
  ordersTodayCount: number
  needsAttentionCount: number
  failedErpCount: number
  pendingErpCount: number
  awaitingPaymentCount: number
  nextDeliveryDate: string | null
  nextDeliveryCount: number
  lastErpActivityAt: string | null
  lastErpActivityStatus: 'pending' | 'processing' | 'exported' | 'failed' | null
  erpHealth: 'healthy' | 'busy' | 'attention'
  recentOrders: OrderListItem[]
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
}

export interface AdminCategoryListItem {
  id: string
  name: string
  slug: string
  sortOrder: number
  isActive: boolean
  productCount: number
  variantCount: number
}

export interface AdminCategoryUpsertInput {
  name: string
  slug: string
  sortOrder: number
  illustrationPath?: string
  isActive: boolean
}

export interface AdminClientListItem {
  id: string
  name: string
  erpCode?: string
  isActive: boolean
  farmsCount: number
  usersCount: number
}

export interface AdminClientUpsertInput {
  name: string
  erpCode?: string
  isActive: boolean
}

export interface AdminFarmListItem {
  id: string
  clientId: string
  clientName: string
  name: string
  addressText: string
  contactName?: string
  contactPhone?: string
  erpCode?: string
  isActive: boolean
}

export interface AdminFarmUpsertInput {
  clientId: string
  name: string
  addressText: string
  contactName?: string
  contactPhone?: string
  erpCode?: string
  isActive: boolean
}

export interface AdminUserListItem {
  id: string
  clientId: string | null
  clientName: string | null
  fullName: string
  email: string
  role: 'customer_user' | 'internal_admin'
  isActive: boolean
}

export interface AdminUserUpsertInput {
  clientId?: string | null
  fullName: string
  email: string
  role: 'customer_user' | 'internal_admin'
  isActive: boolean
  password?: string
}
