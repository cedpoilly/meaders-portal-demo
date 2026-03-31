import { and, desc, eq } from 'drizzle-orm'
import type { SafeUser } from '~~/shared/auth/types'
import {
  erpExports,
  orders,
  paymentAttempts
} from '~~/drizzle/schema'
import { getOrderForUser } from '~~/server/services/orders/order-service'
import { useDb } from '~~/server/utils/db/client'

export type MockPaymentOutcome = 'paid' | 'failed'

export function createMockPaymentRedirect(orderId: string) {
  return `/payments/mock/${orderId}`
}

async function getLatestPaymentAttempt(orderId: string) {
  const [attempt] = await useDb()
    .select()
    .from(paymentAttempts)
    .where(eq(paymentAttempts.orderId, orderId))
    .orderBy(desc(paymentAttempts.createdAt))
    .limit(1)

  return attempt || null
}

export async function completeMockPayment(user: SafeUser, orderId: string, outcome: MockPaymentOutcome) {
  const order = await getOrderForUser(user, orderId)

  if (!order) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Order not found.'
    })
  }

  const attempt = await getLatestPaymentAttempt(orderId)

  if (!attempt) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No payment attempt is available for this order.'
    })
  }

  if (order.paymentStatus === 'paid') {
    return {
      orderId,
      paymentStatus: 'paid' as const,
      nextUrl: `/orders/${orderId}/payment-result`
    }
  }

  const now = new Date()

  await useDb().transaction(async (tx) => {
    await tx
      .update(paymentAttempts)
      .set({
        status: outcome === 'paid' ? 'succeeded' : 'failed',
        providerPayload: {
          ...(typeof attempt.providerPayload === 'object' && attempt.providerPayload !== null ? attempt.providerPayload : {}),
          outcome,
          resolvedAt: now.toISOString()
        },
        completedAt: now,
        updatedAt: now
      })
      .where(eq(paymentAttempts.id, attempt.id))

    await tx
      .update(orders)
      .set({
        status: outcome === 'paid' ? 'submitted' : 'awaiting_payment',
        paymentStatus: outcome,
        submittedAt: outcome === 'paid' ? now : null,
        updatedAt: now
      })
      .where(eq(orders.id, orderId))

    if (outcome === 'paid') {
      const [existingExport] = await tx
        .select({ id: erpExports.id })
        .from(erpExports)
        .where(and(
          eq(erpExports.orderId, orderId),
          eq(erpExports.action, 'create')
        ))
        .limit(1)

      if (!existingExport) {
        await tx.insert(erpExports).values({
          orderId,
          action: 'create',
          status: 'pending',
          payloadJson: {
            orderNumber: order.orderNumber,
            itemCount: order.items.length,
            farmName: order.farmName,
            requestedDeliveryDate: order.requestedDeliveryDate,
            requestedDeliveryTime: order.requestedDeliveryTime
          }
        })
      }
    }
  })

  return {
    orderId,
    paymentStatus: outcome,
    nextUrl: `/orders/${orderId}/payment-result`
  }
}
