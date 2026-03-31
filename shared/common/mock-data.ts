import type { SafeUser } from '~~/shared/auth/types'
import type { Category, ProductCard } from '~~/shared/catalog/types'
import type { OrderDetail } from '~~/shared/orders/types'

export const MOCK_USERS: SafeUser[] = [
  {
    id: 'usr_customer_1',
    clientId: 'cli_1',
    role: 'customer_user',
    email: 'buyer@acme.test',
    fullName: 'Jane Doe'
  },
  {
    id: 'usr_admin_1',
    clientId: null,
    role: 'internal_admin',
    email: 'admin@meaders.test',
    fullName: 'Operations Admin'
  }
]

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat_layers',
    name: 'Layers',
    slug: 'layers'
  },
  {
    id: 'cat_broilers',
    name: 'Broilers',
    slug: 'broilers'
  },
  {
    id: 'cat_pigs',
    name: 'Pigs',
    slug: 'pigs'
  }
]

export const MOCK_PRODUCTS: ProductCard[] = [
  {
    id: 'prd_1',
    sku: 'FD-001',
    name: 'Layer Feed Premium',
    description: 'Balanced feed for laying hens.',
    categoryName: 'Layers',
    categorySlug: 'layers',
    isActive: true,
    variants: [
      { id: 'var_1', formName: 'Pellets', deliveryTypeName: 'Bags', price: 850, currency: 'MUR' },
      { id: 'var_2', formName: 'Mash', deliveryTypeName: 'Bulk', price: 820, currency: 'MUR' }
    ]
  },
  {
    id: 'prd_2',
    sku: 'FD-002',
    name: 'Broiler Starter',
    description: 'Starter feed for broiler growth.',
    categoryName: 'Broilers',
    categorySlug: 'broilers',
    isActive: true,
    variants: [
      { id: 'var_3', formName: 'Crumbs', deliveryTypeName: 'Bags', price: 910, currency: 'MUR' }
    ]
  },
  {
    id: 'prd_3',
    sku: 'FD-003',
    name: 'Pig Grower Plus',
    description: 'High-energy ration for growth stages.',
    categoryName: 'Pigs',
    categorySlug: 'pigs',
    isActive: true,
    variants: [
      { id: 'var_4', formName: 'Pellets', deliveryTypeName: 'Bags', price: 780, currency: 'MUR' }
    ]
  }
]

export const MOCK_ORDERS: OrderDetail[] = [
  {
    id: 'ord_1',
    orderNumber: 'MDR-000121',
    clientId: 'cli_1',
    clientName: 'Acme Farms Ltd',
    farmName: 'North Farm',
    createdAt: '2026-03-25T08:30:00.000Z',
    requestedDeliveryDate: '2026-03-29',
    requestedDeliveryTime: '10:00',
    total: 2125,
    currency: 'MUR',
    status: 'submitted',
    paymentStatus: 'paid',
    erpStatus: 'pending',
    createdByName: 'Jane Doe',
    deliveryNote: 'North silo',
    items: [
      {
        id: 'oi_1',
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
    id: 'ord_2',
    orderNumber: 'MDR-000120',
    clientId: 'cli_1',
    clientName: 'Acme Farms Ltd',
    farmName: 'North Farm',
    createdAt: '2026-03-22T14:00:00.000Z',
    requestedDeliveryDate: '2026-03-26',
    requestedDeliveryTime: '09:00',
    total: 910,
    currency: 'MUR',
    status: 'submitted',
    paymentStatus: 'paid',
    erpStatus: 'failed',
    createdByName: 'Jane Doe',
    items: [
      {
        id: 'oi_2',
        productName: 'Broiler Starter',
        formName: 'Crumbs',
        deliveryTypeName: 'Bags',
        quantity: 1,
        unitPrice: 910,
        lineTotal: 910
      }
    ]
  }
]

export const MOCK_FARMS = [
  { id: 'farm_north', name: 'North Farm' },
  { id: 'farm_river', name: 'Riverside Farm' }
]
