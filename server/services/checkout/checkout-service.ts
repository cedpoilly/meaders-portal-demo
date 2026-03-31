import { randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import type { SafeUser } from '~~/shared/auth/types'
import {
  cartItems,
  carts,
  paymentAttempts,
  farms,
  orderItems,
  orders
} from '~~/drizzle/schema'
import { getOrderForUser } from '~~/server/services/orders/order-service'
import { createMockPaymentRedirect } from '~~/server/services/payments/mock-payment-service'
import { useDb } from '~~/server/utils/db/client'

function generateOrderNumber() {
  const now = new Date()
  const stamp = now.toISOString().replace(/\D/g, '').slice(0, 14)
  return `MDR-${stamp}-${randomUUID().slice(0, 4).toUpperCase()}`
}

export async function createCheckout(user: SafeUser, payload: {
  farmId: string
  requestedDeliveryDate: string
  requestedDeliveryTime: string
  deliveryNote?: string
}) {
  const clientId = user.clientId

  if (!clientId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Only client users can create orders.'
    })
  }

  const db = useDb()
  const orderId = await db.transaction(async (tx) => {
    const [farm] = await tx
      .select()
      .from(farms)
      .where(and(
        eq(farms.id, payload.farmId),
        eq(farms.clientId, clientId),
        eq(farms.isActive, true)
      ))
      .limit(1)

    if (!farm) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Selected farm is not available for this client.'
      })
    }

    const [cart] = await tx
      .select()
      .from(carts)
      .where(eq(carts.userId, user.id))
      .limit(1)

    if (!cart) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No cart found for this user.'
      })
    }

    const items = await tx
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, cart.id))

    if (!items.length) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Cart is empty.'
      })
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPriceSnapshot), 0)
    const [createdOrder] = await tx.insert(orders).values({
      orderNumber: generateOrderNumber(),
      clientId,
      createdByUserId: user.id,
      status: 'awaiting_payment',
      paymentStatus: 'pending',
      erpStatus: 'pending',
      currency: items[0]?.currencySnapshot || 'MUR',
      subtotal: subtotal.toFixed(2),
      total: subtotal.toFixed(2),
      requestedDeliveryDate: payload.requestedDeliveryDate,
      requestedDeliveryTime: payload.requestedDeliveryTime,
      farmId: farm.id,
      deliveryPlaceSnapshot: farm.name,
      deliveryAddressSnapshot: farm.addressText,
      deliveryNote: payload.deliveryNote || null,
      submittedAt: null
    }).returning({
      id: orders.id,
      orderNumber: orders.orderNumber
    })

    if (!createdOrder) {
      throw new Error('Unable to create order.')
    }

    await tx.insert(orderItems).values(items.map(item => ({
      orderId: createdOrder.id,
      productVariantId: item.productVariantId,
      productNameSnapshot: item.productNameSnapshot,
      skuSnapshot: item.skuSnapshot,
      formNameSnapshot: item.formNameSnapshot,
      deliveryTypeNameSnapshot: item.deliveryTypeNameSnapshot,
      unitPrice: String(item.unitPriceSnapshot),
      quantity: String(item.quantity),
      lineTotal: (Number(item.quantity) * Number(item.unitPriceSnapshot)).toFixed(2)
    })))

    await tx.insert(paymentAttempts).values({
      orderId: createdOrder.id,
      provider: 'mock',
      status: 'pending',
      idempotencyKey: randomUUID(),
      providerReference: `mock-${createdOrder.id}`,
      providerPayload: {
        orderNumber: createdOrder.orderNumber,
        itemCount: items.length,
        farmName: farm.name,
        requestedDeliveryDate: payload.requestedDeliveryDate,
        requestedDeliveryTime: payload.requestedDeliveryTime
      }
    })

    await tx
      .delete(cartItems)
      .where(eq(cartItems.cartId, cart.id))

    return createdOrder.id
  })

  const order = await getOrderForUser(user, orderId)

  if (!order) {
    throw new Error('Created order could not be reloaded.')
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    payment: {
      provider: 'mock',
      status: 'pending',
      redirectUrl: createMockPaymentRedirect(order.id)
    }
  }
}
