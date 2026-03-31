import type {
  AdminCategoryListItem,
  AdminClientListItem,
  AdminFarmListItem,
  AdminUserListItem
} from '../admin/types'
import type { SafeUser } from '../auth/types'
import type { CatalogLookupItem } from '../catalog/types'
import type { OrderDetail } from '../orders/types'

export interface DemoUserRecord extends SafeUser {
  isActive: boolean
  password: string
}

export interface DemoClientRecord extends Omit<AdminClientListItem, 'farmsCount' | 'usersCount'> {}

export interface DemoFarmRecord extends AdminFarmListItem {}

export interface DemoCategoryRecord extends Omit<AdminCategoryListItem, 'productCount' | 'variantCount'> {
  illustrationPath?: string
}

export interface DemoProductVariantRecord {
  id: string
  formId: string
  deliveryTypeId: string
  erpCode?: string
  currency: string
  price: number
  isActive: boolean
}

export interface DemoProductRecord {
  id: string
  sku: string
  name: string
  description: string
  categoryId: string
  baseUnit: string
  erpCode?: string
  isActive: boolean
  variants: DemoProductVariantRecord[]
}

export interface DemoCartRecordItem {
  id: string
  productVariantId: string
  quantity: number
}

export interface DemoStoreState {
  sessionUserId: string | null
  users: DemoUserRecord[]
  clients: DemoClientRecord[]
  farms: DemoFarmRecord[]
  categories: DemoCategoryRecord[]
  productForms: CatalogLookupItem[]
  deliveryTypes: CatalogLookupItem[]
  products: DemoProductRecord[]
  cartsByUser: Record<string, DemoCartRecordItem[]>
  orders: OrderDetail[]
  lastErpActivityAt: string | null
  lastErpActivityStatus: 'pending' | 'processing' | 'exported' | 'failed' | null
}

export const DEMO_STATIC_ROUTES = [
  '/',
  '/login',
  '/catalog',
  '/cart',
  '/checkout',
  '/orders',
  '/orders/ord_customer_recent',
  '/orders/ord_customer_recent/payment-result',
  '/orders/ord_payment_hold',
  '/orders/ord_payment_hold/payment-result',
  '/payments/mock/ord_payment_hold',
  '/admin',
  '/admin/orders',
  '/admin/orders/ord_demo_failed',
  '/admin/orders/ord_demo_exported',
  '/admin/orders/ord_payment_hold',
  '/admin/products',
  '/admin/products/new',
  '/admin/products/prd_layers_premium',
  '/admin/categories',
  '/admin/farms',
  '/admin/clients',
  '/admin/users'
]

function toDateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}

function toDateTime(base: Date, daysOffset: number, hour: number, minute: number) {
  const value = new Date(base)
  value.setDate(value.getDate() + daysOffset)
  value.setHours(hour, minute, 0, 0)
  return value.toISOString()
}

function toTime(hour: number, minute: number) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export function createDemoState(): DemoStoreState {
  const now = new Date()
  const tomorrow = toDateOnly(new Date(now.getTime() + 24 * 60 * 60 * 1000))
  const inTwoDays = toDateOnly(new Date(now.getTime() + 48 * 60 * 60 * 1000))

  return {
    sessionUserId: null,
    users: [
      {
        id: 'usr_customer_acme',
        clientId: 'cli_acme',
        role: 'customer_user',
        email: 'buyer@acme.test',
        fullName: 'Jane Doe',
        isActive: true,
        password: 'prototype'
      },
      {
        id: 'usr_customer_sunrise',
        clientId: 'cli_sunrise',
        role: 'customer_user',
        email: 'buyer@sunrise.test',
        fullName: 'Samuel Noel',
        isActive: true,
        password: 'prototype'
      },
      {
        id: 'usr_admin_ops',
        clientId: null,
        role: 'internal_admin',
        email: 'admin@meaders.test',
        fullName: 'Operations Admin',
        isActive: true,
        password: 'prototype'
      }
    ],
    clients: [
      {
        id: 'cli_acme',
        name: 'Acme Farms Ltd',
        erpCode: 'ACME',
        isActive: true
      },
      {
        id: 'cli_sunrise',
        name: 'Sunrise Poultry Co',
        erpCode: 'SUNR',
        isActive: true
      }
    ],
    farms: [
      {
        id: 'farm_north',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        name: 'North Farm',
        addressText: 'Royal Road, Nouvelle France',
        contactName: 'Mina Ramlall',
        contactPhone: '+230 5798 2201',
        erpCode: 'NF-01',
        isActive: true
      },
      {
        id: 'farm_river',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        name: 'Riverside Farm',
        addressText: 'B47, Riviere du Rempart',
        contactName: 'Kevin Nundlall',
        contactPhone: '+230 5981 1090',
        erpCode: 'RF-02',
        isActive: true
      },
      {
        id: 'farm_sunrise',
        clientId: 'cli_sunrise',
        clientName: 'Sunrise Poultry Co',
        name: 'Sunrise Yard',
        addressText: 'Coastal Road, Belle Vue',
        contactName: 'Asha Mungur',
        contactPhone: '+230 5760 9901',
        erpCode: 'SY-01',
        isActive: true
      }
    ],
    categories: [
      {
        id: 'cat_layers',
        name: 'Layers',
        slug: 'layers',
        sortOrder: 0,
        isActive: true
      },
      {
        id: 'cat_broilers',
        name: 'Broilers',
        slug: 'broilers',
        sortOrder: 1,
        isActive: true
      },
      {
        id: 'cat_pigs',
        name: 'Pigs',
        slug: 'pigs',
        sortOrder: 2,
        isActive: true
      }
    ],
    productForms: [
      { id: 'form_pellets', name: 'Pellets', code: 'pellets' },
      { id: 'form_mash', name: 'Mash', code: 'mash' },
      { id: 'form_crumbs', name: 'Crumbs', code: 'crumbs' }
    ],
    deliveryTypes: [
      { id: 'delivery_bags', name: 'Bags', code: 'bags' },
      { id: 'delivery_bulk', name: 'Bulk', code: 'bulk' }
    ],
    products: [
      {
        id: 'prd_layers_premium',
        sku: 'FD-001',
        name: 'Layer Feed Premium',
        description: 'Balanced feed for laying hens.',
        categoryId: 'cat_layers',
        baseUnit: 'kg',
        erpCode: 'FD001',
        isActive: true,
        variants: [
          {
            id: 'var_layers_pellets_bags',
            formId: 'form_pellets',
            deliveryTypeId: 'delivery_bags',
            erpCode: 'FD001-PB',
            currency: 'MUR',
            price: 850,
            isActive: true
          },
          {
            id: 'var_layers_mash_bulk',
            formId: 'form_mash',
            deliveryTypeId: 'delivery_bulk',
            erpCode: 'FD001-MK',
            currency: 'MUR',
            price: 820,
            isActive: true
          }
        ]
      },
      {
        id: 'prd_broiler_starter',
        sku: 'FD-002',
        name: 'Broiler Starter',
        description: 'Starter feed for broiler growth.',
        categoryId: 'cat_broilers',
        baseUnit: 'kg',
        erpCode: 'FD002',
        isActive: true,
        variants: [
          {
            id: 'var_broiler_crumbs_bags',
            formId: 'form_crumbs',
            deliveryTypeId: 'delivery_bags',
            erpCode: 'FD002-CB',
            currency: 'MUR',
            price: 910,
            isActive: true
          }
        ]
      },
      {
        id: 'prd_pig_grower',
        sku: 'FD-003',
        name: 'Pig Grower Plus',
        description: 'High-energy ration for growth stages.',
        categoryId: 'cat_pigs',
        baseUnit: 'kg',
        erpCode: 'FD003',
        isActive: true,
        variants: [
          {
            id: 'var_pig_pellets_bags',
            formId: 'form_pellets',
            deliveryTypeId: 'delivery_bags',
            erpCode: 'FD003-PB',
            currency: 'MUR',
            price: 780,
            isActive: true
          }
        ]
      }
    ],
    cartsByUser: {
      usr_customer_acme: [
        {
          id: 'cart_item_layers',
          productVariantId: 'var_layers_mash_bulk',
          quantity: 1.5
        },
        {
          id: 'cart_item_broiler',
          productVariantId: 'var_broiler_crumbs_bags',
          quantity: 1
        }
      ]
    },
    orders: [
      {
        id: 'ord_demo_failed',
        orderNumber: 'MDR-DEMO-FAILED',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        farmName: 'North Farm',
        createdAt: toDateTime(now, 0, 9, 10),
        requestedDeliveryDate: tomorrow,
        requestedDeliveryTime: toTime(9, 30),
        total: 2125,
        currency: 'MUR',
        status: 'submitted',
        paymentStatus: 'paid',
        erpStatus: 'failed',
        createdByName: 'Jane Doe',
        deliveryNote: 'Unload at north silo',
        items: [
          {
            id: 'oi_failed_1',
            productName: 'Layer Feed Premium',
            formName: 'Pellets',
            deliveryTypeName: 'Bags',
            quantity: 2.5,
            unitPrice: 850,
            lineTotal: 2125
          }
        ]
      },
      {
        id: 'ord_demo_exported',
        orderNumber: 'MDR-DEMO-EXPORTED',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        farmName: 'Riverside Farm',
        createdAt: toDateTime(now, -1, 14, 20),
        requestedDeliveryDate: tomorrow,
        requestedDeliveryTime: toTime(14, 0),
        total: 910,
        currency: 'MUR',
        status: 'submitted',
        paymentStatus: 'paid',
        erpStatus: 'exported',
        createdByName: 'Jane Doe',
        deliveryNote: 'Call before arrival',
        items: [
          {
            id: 'oi_exported_1',
            productName: 'Broiler Starter',
            formName: 'Crumbs',
            deliveryTypeName: 'Bags',
            quantity: 1,
            unitPrice: 910,
            lineTotal: 910
          }
        ]
      },
      {
        id: 'ord_customer_recent',
        orderNumber: 'MDR-000121',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        farmName: 'North Farm',
        createdAt: toDateTime(now, 0, 11, 45),
        requestedDeliveryDate: inTwoDays,
        requestedDeliveryTime: toTime(10, 0),
        total: 2125,
        currency: 'MUR',
        status: 'submitted',
        paymentStatus: 'paid',
        erpStatus: 'pending',
        createdByName: 'Jane Doe',
        deliveryNote: 'North silo',
        items: [
          {
            id: 'oi_recent_1',
            productName: 'Layer Feed Premium',
            formName: 'Pellets',
            deliveryTypeName: 'Bags',
            quantity: 2.5,
            unitPrice: 850,
            lineTotal: 2125
          }
        ]
      },
      {
        id: 'ord_payment_hold',
        orderNumber: 'MDR-000122',
        clientId: 'cli_acme',
        clientName: 'Acme Farms Ltd',
        farmName: 'North Farm',
        createdAt: toDateTime(now, 0, 15, 5),
        requestedDeliveryDate: inTwoDays,
        requestedDeliveryTime: toTime(15, 0),
        total: 910,
        currency: 'MUR',
        status: 'awaiting_payment',
        paymentStatus: 'failed',
        erpStatus: 'pending',
        createdByName: 'Jane Doe',
        deliveryNote: 'Hold near loading bay',
        items: [
          {
            id: 'oi_hold_1',
            productName: 'Broiler Starter',
            formName: 'Crumbs',
            deliveryTypeName: 'Bags',
            quantity: 1,
            unitPrice: 910,
            lineTotal: 910
          }
        ]
      }
    ],
    lastErpActivityAt: toDateTime(now, 0, 10, 5),
    lastErpActivityStatus: 'failed'
  }
}
