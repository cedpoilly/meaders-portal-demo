import type {
  AdminCategoryListItem,
  AdminCategoryUpsertInput,
  AdminClientListItem,
  AdminClientUpsertInput,
  AdminFarmListItem,
  AdminFarmUpsertInput,
  AdminOverview,
  AdminUserListItem,
  AdminUserUpsertInput,
  PaginationMeta
} from '~~/shared/admin/types'
import type { SafeUser } from '~~/shared/auth/types'
import type {
  AdminProductDetail,
  AdminProductListItem,
  AdminProductLookups,
  AdminProductUpsertInput,
  Category,
  ProductCard,
  ProductVariant
} from '~~/shared/catalog/types'
import type { CartItem, CartSnapshot } from '~~/shared/cart/types'
import {
  createDemoState,
  type DemoCartRecordItem,
  type DemoCategoryRecord,
  type DemoClientRecord,
  type DemoFarmRecord,
  type DemoProductRecord,
  type DemoProductVariantRecord,
  type DemoStoreState,
  type DemoUserRecord
} from '~~/shared/common/demo-seed'
import type { OrderDetail, OrderListItem } from '~~/shared/orders/types'

const STORAGE_KEY = 'meaders-demo-state-v1'

function sortByName<T extends { name: string }>(items: T[]) {
  return [...items].sort((left, right) => left.name.localeCompare(right.name))
}

function sortByFullName<T extends { fullName: string }>(items: T[]) {
  return [...items].sort((left, right) => left.fullName.localeCompare(right.fullName))
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function containsSearch(haystack: string, search: string) {
  return haystack.toLowerCase().includes(search.trim().toLowerCase())
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const currentPage = Math.max(1, page)
  const currentPageSize = Math.max(1, pageSize)
  const start = (currentPage - 1) * currentPageSize

  return {
    items: items.slice(start, start + currentPageSize),
    pagination: {
      page: currentPage,
      pageSize: currentPageSize,
      total: items.length
    } satisfies PaginationMeta
  }
}

export function useDemoStore() {
  const store = useState<DemoStoreState>('demo-store', () => createDemoState())
  const hydrated = useState<boolean>('demo-store-hydrated', () => false)

  if (import.meta.client && !hydrated.value) {
    const savedState = window.localStorage.getItem(STORAGE_KEY)

    if (savedState) {
      try {
        store.value = JSON.parse(savedState) as DemoStoreState
      }
      catch {
        store.value = createDemoState()
      }
    }

    hydrated.value = true
  }

  const persist = () => {
    if (!import.meta.client) {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store.value))
  }

  const getClientName = (clientId: string | null) => {
    if (!clientId) {
      return null
    }

    return store.value.clients.find(client => client.id === clientId)?.name ?? null
  }

  const getCategory = (categoryId: string) => store.value.categories.find(category => category.id === categoryId) ?? null
  const getProduct = (productId: string) => store.value.products.find(product => product.id === productId) ?? null

  const getVariant = (variantId: string) => {
    for (const product of store.value.products) {
      const variant = product.variants.find(entry => entry.id === variantId)

      if (variant) {
        return {
          product,
          variant
        }
      }
    }

    return null
  }

  const getFormName = (formId: string) => store.value.productForms.find(form => form.id === formId)?.name ?? 'Unknown form'
  const getDeliveryTypeName = (deliveryTypeId: string) => store.value.deliveryTypes.find(type => type.id === deliveryTypeId)?.name ?? 'Unknown delivery'

  const createId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`
  const createOrderNumber = () => `MDR-${String(store.value.orders.length + 123).padStart(6, '0')}`

  const toSafeUser = (user: DemoUserRecord): SafeUser => ({
    id: user.id,
    clientId: user.clientId,
    role: user.role,
    email: user.email,
    fullName: user.fullName
  })

  const getCurrentUserRecord = () => {
    if (!store.value.sessionUserId) {
      return null
    }

    return store.value.users.find(user => user.id === store.value.sessionUserId && user.isActive) ?? null
  }

  const requireCurrentUser = () => {
    const user = getCurrentUserRecord()

    if (!user) {
      throw new Error('Sign in to continue.')
    }

    return user
  }

  const listCategories = (): Category[] => {
    return [...store.value.categories]
      .filter(category => category.isActive)
      .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name))
      .map(category => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        illustrationPath: category.illustrationPath
      }))
  }

  const toProductVariant = (variant: DemoProductVariantRecord): ProductVariant => ({
    id: variant.id,
    formId: variant.formId,
    formName: getFormName(variant.formId),
    deliveryTypeId: variant.deliveryTypeId,
    deliveryTypeName: getDeliveryTypeName(variant.deliveryTypeId),
    erpCode: variant.erpCode,
    currency: variant.currency,
    price: variant.price,
    isActive: variant.isActive
  })

  const toProductCard = (product: DemoProductRecord): ProductCard => {
    const category = getCategory(product.categoryId)

    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      categoryName: category?.name ?? 'Unknown category',
      categorySlug: category?.slug ?? 'unknown',
      isActive: product.isActive,
      variants: product.variants
        .filter(variant => variant.isActive)
        .map(toProductVariant)
    }
  }

  const listCatalogProducts = (filters: {
    search?: string
    categorySlug?: string
    page: number
    pageSize: number
  }) => {
    const search = filters.search?.trim() ?? ''
    const items = store.value.products
      .filter(product => product.isActive)
      .map(toProductCard)
      .filter(product => {
        if (filters.categorySlug && product.categorySlug !== filters.categorySlug) {
          return false
        }

        if (!search) {
          return true
        }

        return containsSearch(`${product.name} ${product.sku} ${product.description}`, search)
      })

    return paginate(items, filters.page, filters.pageSize)
  }

  const toCartItem = (item: DemoCartRecordItem): CartItem | null => {
    const variantResult = getVariant(item.productVariantId)

    if (!variantResult) {
      return null
    }

    return {
      id: item.id,
      productId: variantResult.product.id,
      productName: variantResult.product.name,
      variant: toProductVariant(variantResult.variant),
      quantity: item.quantity
    }
  }

  const toCartSnapshot = (userId: string): CartSnapshot => {
    const items = (store.value.cartsByUser[userId] ?? [])
      .map(toCartItem)
      .filter((item): item is CartItem => Boolean(item))

    const subtotal = items.reduce((total, item) => total + item.variant.price * item.quantity, 0)

    return {
      id: `cart_${userId}`,
      items,
      totals: {
        subtotal,
        total: subtotal
      }
    }
  }

  const getCartSnapshotForCurrentUser = () => {
    const user = getCurrentUserRecord()

    if (!user) {
      return {
        id: 'cart',
        items: [],
        totals: {
          subtotal: 0,
          total: 0
        }
      } satisfies CartSnapshot
    }

    return toCartSnapshot(user.id)
  }

  const setCartItems = (userId: string, items: DemoCartRecordItem[]) => {
    store.value.cartsByUser[userId] = items
    persist()
  }

  const addCartItem = (variantId: string, quantity: number) => {
    const user = requireCurrentUser()
    const variantResult = getVariant(variantId)

    if (!variantResult) {
      throw new Error('The selected variant is not available.')
    }

    const nextItems = [...(store.value.cartsByUser[user.id] ?? [])]
    const existing = nextItems.find(item => item.productVariantId === variantId)

    if (existing) {
      existing.quantity += quantity
    }
    else {
      nextItems.push({
        id: createId('cart_item'),
        productVariantId: variantId,
        quantity
      })
    }

    setCartItems(user.id, nextItems)
    return toCartSnapshot(user.id)
  }

  const updateCartItem = (itemId: string, quantity: number) => {
    const user = requireCurrentUser()
    const nextItems = [...(store.value.cartsByUser[user.id] ?? [])]
    const item = nextItems.find(entry => entry.id === itemId)

    if (!item) {
      throw new Error('The selected cart line no longer exists.')
    }

    item.quantity = quantity
    setCartItems(user.id, nextItems)
    return toCartSnapshot(user.id)
  }

  const removeCartItem = (itemId: string) => {
    const user = requireCurrentUser()
    const nextItems = (store.value.cartsByUser[user.id] ?? []).filter(item => item.id !== itemId)
    setCartItems(user.id, nextItems)
    return toCartSnapshot(user.id)
  }

  const clearCart = () => {
    const user = getCurrentUserRecord()

    if (!user) {
      return {
        id: 'cart',
        items: [],
        totals: {
          subtotal: 0,
          total: 0
        }
      } satisfies CartSnapshot
    }

    setCartItems(user.id, [])
    return toCartSnapshot(user.id)
  }

  const listCustomerFarms = () => {
    const user = requireCurrentUser()

    return store.value.farms
      .filter(farm => farm.isActive && farm.clientId === user.clientId)
      .map(farm => ({
        id: farm.id,
        name: farm.name,
        addressText: farm.addressText
      }))
  }

  const findOrder = (orderId: string) => store.value.orders.find(order => order.id === orderId) ?? null

  const updateLastErpActivity = (status: DemoStoreState['lastErpActivityStatus']) => {
    store.value.lastErpActivityAt = new Date().toISOString()
    store.value.lastErpActivityStatus = status
  }

  const createOrderFromCart = (payload: {
    farmId: string
    requestedDeliveryDate: string
    requestedDeliveryTime: string
    deliveryNote?: string
  }) => {
    const user = requireCurrentUser()

    if (!user.clientId) {
      throw new Error('Customer account is missing a client assignment.')
    }

    const farm = store.value.farms.find(entry => entry.id === payload.farmId && entry.clientId === user.clientId && entry.isActive)

    if (!farm) {
      throw new Error('Select a valid delivery farm before continuing.')
    }

    const cart = toCartSnapshot(user.id)

    if (cart.items.length === 0) {
      throw new Error('Add at least one item before checkout.')
    }

    const orderId = createId('ord')
    const order: OrderDetail = {
      id: orderId,
      orderNumber: createOrderNumber(),
      clientId: user.clientId,
      clientName: getClientName(user.clientId) ?? 'Unknown client',
      farmName: farm.name,
      createdAt: new Date().toISOString(),
      requestedDeliveryDate: payload.requestedDeliveryDate,
      requestedDeliveryTime: payload.requestedDeliveryTime,
      total: cart.totals.total,
      currency: 'MUR',
      status: 'awaiting_payment',
      paymentStatus: 'pending',
      erpStatus: 'pending',
      createdByName: user.fullName,
      deliveryNote: payload.deliveryNote?.trim() || '',
      items: cart.items.map(item => ({
        id: createId('oi'),
        productName: item.productName,
        formName: item.variant.formName,
        deliveryTypeName: item.variant.deliveryTypeName,
        quantity: item.quantity,
        unitPrice: item.variant.price,
        lineTotal: item.variant.price * item.quantity
      }))
    }

    store.value.orders.unshift(order)
    setCartItems(user.id, [])
    persist()

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      payment: {
        provider: 'mock',
        status: order.paymentStatus,
        redirectUrl: `/payments/mock/${order.id}`
      }
    }
  }

  const resolveMockPayment = (orderId: string, outcome: 'paid' | 'failed') => {
    const order = findOrder(orderId)

    if (!order) {
      throw new Error('The selected order is not available for payment.')
    }

    if (outcome === 'paid') {
      order.paymentStatus = 'paid'
      order.status = 'submitted'
      order.erpStatus = 'pending'
      updateLastErpActivity('pending')
    }
    else {
      order.paymentStatus = 'failed'
      order.status = 'awaiting_payment'
    }

    persist()

    return {
      nextUrl: `/orders/${order.id}/payment-result?outcome=${outcome}`
    }
  }

  const getPaymentState = (orderId: string) => {
    const order = findOrder(orderId)

    return {
      orderId,
      paymentStatus: order?.paymentStatus ?? 'pending',
      erpStatus: order?.erpStatus ?? 'pending'
    } as const
  }

  const listCustomerOrders = () => {
    const user = requireCurrentUser()

    return store.value.orders
      .filter(order => order.clientId === user.clientId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map(order => cloneValue(order) as OrderListItem)
  }

  const getVisibleOrder = (orderId: string) => {
    const user = requireCurrentUser()
    const order = findOrder(orderId)

    if (!order) {
      return null
    }

    if (user.role === 'internal_admin') {
      return cloneValue(order)
    }

    if (order.clientId !== user.clientId) {
      return null
    }

    return cloneValue(order)
  }

  const listAdminOrders = (filters: {
    search?: string
    status?: string
    erpStatus?: string
    page: number
    pageSize: number
  }) => {
    const search = filters.search?.trim() ?? ''
    const items = [...store.value.orders]
      .filter(order => {
        if (filters.status && order.status !== filters.status) {
          return false
        }

        if (filters.erpStatus && order.erpStatus !== filters.erpStatus) {
          return false
        }

        if (!search) {
          return true
        }

        return containsSearch(`${order.orderNumber} ${order.clientName} ${order.farmName}`, search)
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))

    return paginate(items, filters.page, filters.pageSize)
  }

  const updateOrder = (orderId: string, payload: {
    requestedDeliveryDate?: string
    requestedDeliveryTime?: string
    deliveryNote?: string | null
  }) => {
    const order = findOrder(orderId)

    if (!order) {
      throw new Error('The selected order is not available.')
    }

    if (order.status !== 'submitted' || order.erpStatus === 'exported') {
      throw new Error('Only submitted orders that have not been exported can be edited.')
    }

    if (payload.requestedDeliveryDate !== undefined) {
      order.requestedDeliveryDate = payload.requestedDeliveryDate
    }

    if (payload.requestedDeliveryTime !== undefined) {
      order.requestedDeliveryTime = payload.requestedDeliveryTime
    }

    if (payload.deliveryNote !== undefined) {
      order.deliveryNote = payload.deliveryNote ?? ''
    }

    persist()
    return cloneValue(order)
  }

  const cancelOrder = (orderId: string) => {
    const order = findOrder(orderId)

    if (!order) {
      throw new Error('The selected order is not available.')
    }

    if (order.status !== 'submitted' || order.erpStatus === 'exported') {
      throw new Error('Only submitted orders that have not been exported can be cancelled.')
    }

    order.status = 'cancelled'
    persist()
    return cloneValue(order)
  }

  const retryErpExport = (orderId: string) => {
    const order = findOrder(orderId)

    if (!order) {
      throw new Error('The selected order is not available.')
    }

    if (order.status !== 'submitted' || order.erpStatus !== 'failed') {
      throw new Error('Only failed ERP exports can be retried.')
    }

    order.erpStatus = 'pending'
    updateLastErpActivity('pending')
    persist()

    return {
      id: createId('erp'),
      orderId,
      status: 'pending'
    }
  }

  const listAdminCategories = (): AdminCategoryListItem[] => {
    return [...store.value.categories]
      .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name))
      .map((category): AdminCategoryListItem => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        sortOrder: category.sortOrder,
        isActive: category.isActive,
        productCount: store.value.products.filter(product => product.categoryId === category.id).length,
        variantCount: store.value.products
          .filter(product => product.categoryId === category.id)
          .reduce((total, product) => total + product.variants.length, 0)
      }))
  }

  const createCategory = (payload: AdminCategoryUpsertInput) => {
    const category: DemoCategoryRecord = {
      id: createId('cat'),
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      sortOrder: payload.sortOrder,
      illustrationPath: payload.illustrationPath?.trim() || undefined,
      isActive: payload.isActive
    }

    store.value.categories.push(category)
    persist()
    return { id: category.id }
  }

  const updateCategory = (id: string, payload: AdminCategoryUpsertInput) => {
    const category = store.value.categories.find(entry => entry.id === id)

    if (!category) {
      throw new Error('The selected category is not available.')
    }

    category.name = payload.name.trim()
    category.slug = payload.slug.trim()
    category.sortOrder = payload.sortOrder
    category.illustrationPath = payload.illustrationPath?.trim() || undefined
    category.isActive = payload.isActive
    persist()
    return { id: category.id }
  }

  const deleteCategory = (id: string) => {
    const category = store.value.categories.find(entry => entry.id === id)

    if (!category) {
      throw new Error('The selected category is not available.')
    }

    category.isActive = false
    persist()
    return { id: category.id }
  }

  const listAdminClients = (): AdminClientListItem[] => {
    return sortByName(store.value.clients).map((client): AdminClientListItem => ({
      id: client.id,
      name: client.name,
      erpCode: client.erpCode,
      isActive: client.isActive,
      farmsCount: store.value.farms.filter(farm => farm.clientId === client.id).length,
      usersCount: store.value.users.filter(user => user.clientId === client.id).length
    }))
  }

  const createClient = (payload: AdminClientUpsertInput) => {
    const client: DemoClientRecord = {
      id: createId('cli'),
      name: payload.name.trim(),
      erpCode: payload.erpCode?.trim() || undefined,
      isActive: payload.isActive
    }

    store.value.clients.push(client)
    persist()
    return { id: client.id }
  }

  const updateClient = (id: string, payload: AdminClientUpsertInput) => {
    const client = store.value.clients.find(entry => entry.id === id)

    if (!client) {
      throw new Error('The selected client is not available.')
    }

    client.name = payload.name.trim()
    client.erpCode = payload.erpCode?.trim() || undefined
    client.isActive = payload.isActive

    store.value.farms = store.value.farms.map(farm => farm.clientId === client.id ? { ...farm, clientName: client.name } : farm)
    store.value.orders = store.value.orders.map(order => order.clientId === client.id ? { ...order, clientName: client.name } : order)
    persist()
    return { id: client.id }
  }

  const listAdminFarms = (): AdminFarmListItem[] => {
    return sortByName(store.value.farms).map(farm => ({
      ...farm
    }))
  }

  const createFarm = (payload: AdminFarmUpsertInput) => {
    const clientName = getClientName(payload.clientId)

    if (!clientName) {
      throw new Error('Select a valid client before creating a farm.')
    }

    const farm: DemoFarmRecord = {
      id: createId('farm'),
      clientId: payload.clientId,
      clientName,
      name: payload.name.trim(),
      addressText: payload.addressText.trim(),
      contactName: payload.contactName?.trim() || undefined,
      contactPhone: payload.contactPhone?.trim() || undefined,
      erpCode: payload.erpCode?.trim() || undefined,
      isActive: payload.isActive
    }

    store.value.farms.push(farm)
    persist()
    return { id: farm.id }
  }

  const updateFarm = (id: string, payload: AdminFarmUpsertInput) => {
    const farm = store.value.farms.find(entry => entry.id === id)
    const clientName = getClientName(payload.clientId)

    if (!farm || !clientName) {
      throw new Error('The selected farm is not available.')
    }

    const previousName = farm.name
    farm.clientId = payload.clientId
    farm.clientName = clientName
    farm.name = payload.name.trim()
    farm.addressText = payload.addressText.trim()
    farm.contactName = payload.contactName?.trim() || undefined
    farm.contactPhone = payload.contactPhone?.trim() || undefined
    farm.erpCode = payload.erpCode?.trim() || undefined
    farm.isActive = payload.isActive

    store.value.orders = store.value.orders.map(order => order.farmName === previousName ? { ...order, farmName: farm.name, clientName } : order)
    persist()
    return { id: farm.id }
  }

  const deleteFarm = (id: string) => {
    const farm = store.value.farms.find(entry => entry.id === id)

    if (!farm) {
      throw new Error('The selected farm is not available.')
    }

    farm.isActive = false
    persist()
    return { id: farm.id }
  }

  const listAdminUsers = (): AdminUserListItem[] => {
    return sortByFullName(store.value.users).map((user): AdminUserListItem => ({
      id: user.id,
      clientId: user.clientId,
      clientName: getClientName(user.clientId),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }))
  }

  const createUser = (payload: AdminUserUpsertInput) => {
    const email = normalizeEmail(payload.email)

    if (store.value.users.some(user => normalizeEmail(user.email) === email)) {
      throw new Error('A user with this email already exists.')
    }

    const user: DemoUserRecord = {
      id: createId('usr'),
      clientId: payload.role === 'internal_admin' ? null : payload.clientId ?? null,
      role: payload.role,
      email,
      fullName: payload.fullName.trim(),
      isActive: payload.isActive,
      password: payload.password || 'prototype'
    }

    store.value.users.push(user)
    persist()
    return { id: user.id }
  }

  const updateUser = (id: string, payload: AdminUserUpsertInput) => {
    const user = store.value.users.find(entry => entry.id === id)

    if (!user) {
      throw new Error('The selected user is not available.')
    }

    const email = normalizeEmail(payload.email)
    const duplicate = store.value.users.find(entry => entry.id !== id && normalizeEmail(entry.email) === email)

    if (duplicate) {
      throw new Error('A user with this email already exists.')
    }

    const previousName = user.fullName
    user.email = email
    user.fullName = payload.fullName.trim()
    user.role = payload.role
    user.clientId = payload.role === 'internal_admin' ? null : payload.clientId ?? null
    user.isActive = payload.isActive

    if (payload.password) {
      user.password = payload.password
    }

    store.value.orders = store.value.orders.map(order => order.createdByName === previousName ? { ...order, createdByName: user.fullName } : order)
    persist()
    return { id: user.id }
  }

  const toAdminProductDetail = (product: DemoProductRecord): AdminProductDetail => {
    const category = getCategory(product.categoryId)

    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      categoryName: category?.name ?? 'Unknown category',
      baseUnit: product.baseUnit,
      erpCode: product.erpCode,
      isActive: product.isActive,
      variants: product.variants.map(variant => ({
        id: variant.id,
        formId: variant.formId,
        formName: getFormName(variant.formId),
        deliveryTypeId: variant.deliveryTypeId,
        deliveryTypeName: getDeliveryTypeName(variant.deliveryTypeId),
        erpCode: variant.erpCode,
        currency: variant.currency,
        price: variant.price,
        isActive: variant.isActive
      }))
    }
  }

  const listAdminProducts = (filters: { search?: string, page: number, pageSize: number }) => {
    const search = filters.search?.trim() ?? ''
    const items = store.value.products
      .filter(product => {
        if (!search) {
          return true
        }

        return containsSearch(`${product.name} ${product.sku}`, search)
      })
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((product): AdminProductListItem => ({
        id: product.id,
        sku: product.sku,
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        categoryName: getCategory(product.categoryId)?.name ?? 'Unknown category',
        baseUnit: product.baseUnit,
        erpCode: product.erpCode,
        variantsCount: product.variants.length,
        minPrice: Math.min(...product.variants.map(variant => variant.price)),
        isActive: product.isActive
      }))

    return paginate(items, filters.page, filters.pageSize)
  }

  const getAdminProduct = (id: string) => {
    const product = getProduct(id)
    return product ? toAdminProductDetail(product) : null
  }

  const getProductLookups = (): AdminProductLookups => ({
    categories: listCategories(),
    productForms: cloneValue(store.value.productForms),
    deliveryTypes: cloneValue(store.value.deliveryTypes)
  })

  const upsertProductRecord = (payload: AdminProductUpsertInput, existingId?: string) => {
    const productId = existingId ?? createId('prd')
    const product: DemoProductRecord = {
      id: productId,
      sku: payload.sku.trim(),
      name: payload.name.trim(),
      description: payload.description?.trim() || '',
      categoryId: payload.categoryId,
      baseUnit: payload.baseUnit.trim(),
      erpCode: payload.erpCode?.trim() || undefined,
      isActive: payload.isActive,
      variants: payload.variants.map(variant => ({
        id: variant.id || createId('var'),
        formId: variant.formId,
        deliveryTypeId: variant.deliveryTypeId,
        erpCode: variant.erpCode?.trim() || undefined,
        currency: variant.currency,
        price: variant.price,
        isActive: variant.isActive
      }))
    }

    if (existingId) {
      const index = store.value.products.findIndex(entry => entry.id === existingId)

      if (index === -1) {
        throw new Error('The selected product is not available.')
      }

      store.value.products[index] = product
    }
    else {
      store.value.products.push(product)
    }

    persist()
    return toAdminProductDetail(product)
  }

  const createProduct = (payload: AdminProductUpsertInput) => upsertProductRecord(payload)
  const updateProduct = (id: string, payload: AdminProductUpsertInput) => upsertProductRecord(payload, id)

  const getAdminOverview = (): AdminOverview => {
    const today = new Date().toISOString().slice(0, 10)
    const recentOrders = [...store.value.orders]
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, 4)
      .map(order => cloneValue(order) as OrderListItem)
    const nextSubmittedOrders = store.value.orders
      .filter(order => order.status === 'submitted')
      .sort((left, right) => left.requestedDeliveryDate.localeCompare(right.requestedDeliveryDate))
    const nextDeliveryDate = nextSubmittedOrders[0]?.requestedDeliveryDate ?? null

    return {
      ordersTodayCount: store.value.orders.filter(order => order.createdAt.slice(0, 10) === today).length,
      needsAttentionCount: store.value.orders.filter(order => order.erpStatus === 'failed' || order.paymentStatus === 'failed').length,
      failedErpCount: store.value.orders.filter(order => order.erpStatus === 'failed').length,
      pendingErpCount: store.value.orders.filter(order => order.erpStatus === 'pending' && order.status === 'submitted').length,
      awaitingPaymentCount: store.value.orders.filter(order => order.status === 'awaiting_payment' || order.paymentStatus === 'failed').length,
      nextDeliveryDate,
      nextDeliveryCount: nextDeliveryDate
        ? store.value.orders.filter(order => order.requestedDeliveryDate === nextDeliveryDate && order.status === 'submitted').length
        : 0,
      lastErpActivityAt: store.value.lastErpActivityAt,
      lastErpActivityStatus: store.value.lastErpActivityStatus,
      erpHealth: store.value.lastErpActivityStatus === 'failed'
        ? 'attention'
        : store.value.lastErpActivityStatus === 'pending'
          ? 'busy'
          : 'healthy',
      recentOrders
    }
  }

  const login = (email: string, password: string) => {
    const user = store.value.users.find(entry => normalizeEmail(entry.email) === normalizeEmail(email) && entry.password === password && entry.isActive)

    if (!user) {
      throw new Error('Invalid credentials.')
    }

    store.value.sessionUserId = user.id
    persist()
    return toSafeUser(user)
  }

  const loginAs = (email: string) => {
    const user = store.value.users.find(entry => normalizeEmail(entry.email) === normalizeEmail(email) && entry.isActive)

    if (!user) {
      throw new Error('Invalid user.')
    }

    store.value.sessionUserId = user.id
    persist()
    return toSafeUser(user)
  }

  const logout = () => {
    store.value.sessionUserId = null
    persist()
  }

  const getCurrentUser = () => {
    const user = getCurrentUserRecord()
    return user ? toSafeUser(user) : null
  }

  return {
    store,
    persist,
    login,
    loginAs,
    logout,
    getCurrentUser,
    listCategories,
    listCatalogProducts,
    getCartSnapshotForCurrentUser,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCart,
    listCustomerFarms,
    createOrderFromCart,
    getPaymentState,
    resolveMockPayment,
    listCustomerOrders,
    getVisibleOrder,
    listAdminOrders,
    updateOrder,
    cancelOrder,
    retryErpExport,
    listAdminCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    listAdminClients,
    createClient,
    updateClient,
    listAdminFarms,
    createFarm,
    updateFarm,
    deleteFarm,
    listAdminUsers,
    createUser,
    updateUser,
    listAdminProducts,
    getAdminProduct,
    getProductLookups,
    createProduct,
    updateProduct,
    getAdminOverview
  }
}
