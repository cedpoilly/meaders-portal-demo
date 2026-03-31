import { eq } from 'drizzle-orm'
import { erpExports, orders } from '~~/drizzle/schema'
import { getOrderForAdmin } from '~~/server/services/orders/order-service'
import { useDb } from '~~/server/utils/db/client'

function buildExportPayload(order: NonNullable<Awaited<ReturnType<typeof getOrderForAdmin>>>) {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    clientId: order.clientId,
    farmName: order.farmName,
    requestedDeliveryDate: order.requestedDeliveryDate,
    requestedDeliveryTime: order.requestedDeliveryTime,
    itemCount: order.items.length,
    items: order.items.map(item => ({
      productName: item.productName,
      formName: item.formName,
      deliveryTypeName: item.deliveryTypeName,
      quantity: item.quantity,
      unitPrice: item.unitPrice
    }))
  }
}

export async function retryErpExport(orderId: string) {
  const order = await getOrderForAdmin(orderId)

  if (!order) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Order not found'
    })
  }

  if (order.erpStatus !== 'failed') {
    throw createError({
      statusCode: 409,
      statusMessage: 'ERP retry is only available for failed exports.'
    })
  }

  if (order.status !== 'submitted') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Only submitted orders can be retried for ERP export.'
    })
  }

  const [exportJob] = await useDb()
    .insert(erpExports)
    .values({
      orderId,
      action: 'create',
      status: 'pending',
      payloadJson: buildExportPayload(order)
    })
    .returning()

  await useDb()
    .update(orders)
    .set({
      erpStatus: 'pending',
      updatedAt: new Date()
    })
    .where(eq(orders.id, orderId))

  return exportJob
}
