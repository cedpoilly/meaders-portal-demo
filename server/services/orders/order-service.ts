import { and, desc, eq } from 'drizzle-orm'
import type { SafeUser } from '~~/shared/auth/types'
import type { OrderDetail, OrderListItem } from '~~/shared/orders/types'
import {
  clients,
  farms,
  orderItems,
  orders,
  users
} from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

type OrderRow = Awaited<ReturnType<typeof listOrderRows>>[number]

async function listOrderRows(whereClause?: ReturnType<typeof eq> | ReturnType<typeof and>) {
  return useDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      clientId: orders.clientId,
      clientName: clients.name,
      farmName: farms.name,
      createdAt: orders.createdAt,
      requestedDeliveryDate: orders.requestedDeliveryDate,
      requestedDeliveryTime: orders.requestedDeliveryTime,
      total: orders.total,
      currency: orders.currency,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      erpStatus: orders.erpStatus,
      createdByName: users.fullName,
      deliveryNote: orders.deliveryNote
    })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .innerJoin(farms, eq(farms.id, orders.farmId))
    .innerJoin(users, eq(users.id, orders.createdByUserId))
    .where(whereClause)
    .orderBy(desc(orders.createdAt))
}

function toOrderListItem(row: OrderRow): OrderListItem {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    clientId: row.clientId,
    clientName: row.clientName,
    farmName: row.farmName,
    createdAt: row.createdAt.toISOString(),
    requestedDeliveryDate: row.requestedDeliveryDate,
    requestedDeliveryTime: row.requestedDeliveryTime,
    total: Number(row.total),
    currency: row.currency,
    status: row.status,
    paymentStatus: row.paymentStatus,
    erpStatus: row.erpStatus,
    createdByName: row.createdByName
  }
}

async function getOrderItems(orderId: string) {
  const rows = await useDb()
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))

  return rows.map(item => ({
    id: item.id,
    productName: item.productNameSnapshot,
    formName: item.formNameSnapshot,
    deliveryTypeName: item.deliveryTypeNameSnapshot,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    lineTotal: Number(item.lineTotal)
  }))
}

async function getOrderDetailFromRow(row: OrderRow | undefined | null): Promise<OrderDetail | null> {
  if (!row) {
    return null
  }

  const items = await getOrderItems(row.id)

  return {
    ...toOrderListItem(row),
    deliveryNote: row.deliveryNote || undefined,
    items
  }
}

async function getAdminOrderRow(id: string) {
  const [row] = await listOrderRows(eq(orders.id, id))
  return row || null
}

function assertMutableOrder(row: OrderRow) {
  if (row.erpStatus === 'exported') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Exported orders cannot be modified in this phase.'
    })
  }

  if (row.status === 'deleted') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Deleted orders cannot be modified.'
    })
  }
}

export async function listOrdersForUser(user: SafeUser) {
  if (!user.clientId) {
    return []
  }

  const rows = await listOrderRows(eq(orders.clientId, user.clientId))
  return rows.map(toOrderListItem)
}

export async function getOrderForUser(user: SafeUser, id: string) {
  if (!user.clientId) {
    return null
  }

  const [row] = await listOrderRows(and(
    eq(orders.id, id),
    eq(orders.clientId, user.clientId)
  ))

  return getOrderDetailFromRow(row)
}

export async function listOrdersForAdmin() {
  const rows = await listOrderRows()
  return rows.map(toOrderListItem)
}

export async function listOrdersForAdminPage(options?: {
  search?: string
  status?: OrderListItem['status']
  erpStatus?: OrderListItem['erpStatus']
  page?: number
  pageSize?: number
}) {
  const rows = await listOrderRows()
  const searchTerm = options?.search?.trim().toLowerCase()
  const page = options?.page || 1
  const pageSize = options?.pageSize || 20

  const items = rows
    .map(toOrderListItem)
    .filter((order) => {
      const matchesSearch = !searchTerm
        || `${order.orderNumber} ${order.clientName}`.toLowerCase().includes(searchTerm)
      const matchesStatus = !options?.status || order.status === options.status
      const matchesErpStatus = !options?.erpStatus || order.erpStatus === options.erpStatus

      return matchesSearch && matchesStatus && matchesErpStatus
    })

  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length
  }
}

export async function getOrderForAdmin(id: string) {
  return getOrderDetailFromRow(await getAdminOrderRow(id))
}

export async function updateOrderForAdmin(id: string, payload: {
  requestedDeliveryDate?: string
  requestedDeliveryTime?: string
  deliveryNote?: string | null
}) {
  const row = await getAdminOrderRow(id)

  if (!row) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Order not found'
    })
  }

  assertMutableOrder(row)

  if (row.status === 'cancelled') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Cancelled orders cannot be edited.'
    })
  }

  await useDb()
    .update(orders)
    .set({
      requestedDeliveryDate: payload.requestedDeliveryDate || row.requestedDeliveryDate,
      requestedDeliveryTime: payload.requestedDeliveryTime || row.requestedDeliveryTime,
      deliveryNote: payload.deliveryNote ?? row.deliveryNote ?? null,
      updatedAt: new Date()
    })
    .where(eq(orders.id, id))

  return getOrderForAdmin(id)
}

export async function cancelOrderForAdmin(id: string) {
  const row = await getAdminOrderRow(id)

  if (!row) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Order not found'
    })
  }

  assertMutableOrder(row)

  if (row.status === 'cancelled') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Order is already cancelled.'
    })
  }

  await useDb()
    .update(orders)
    .set({
      status: 'cancelled',
      updatedAt: new Date()
    })
    .where(eq(orders.id, id))

  return getOrderForAdmin(id)
}
