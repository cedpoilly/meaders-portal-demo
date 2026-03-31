import { desc } from 'drizzle-orm'
import type { AdminOverview } from '~~/shared/admin/types'
import { erpExports } from '~~/drizzle/schema'
import { listOrdersForAdmin } from '~~/server/services/orders/order-service'
import { useDb } from '~~/server/utils/db/client'

function getMauritiusDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Indian/Mauritius',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [orders, latestExportRows] = await Promise.all([
    listOrdersForAdmin(),
    useDb()
      .select({
        status: erpExports.status,
        updatedAt: erpExports.updatedAt
      })
      .from(erpExports)
      .orderBy(desc(erpExports.updatedAt))
      .limit(1)
  ])

  const today = getMauritiusDateKey()
  const activeOrders = orders.filter(order => order.status !== 'cancelled' && order.status !== 'deleted')
  const ordersToday = activeOrders.filter(order => getMauritiusDateKey(new Date(order.createdAt)) === today)
  const failedErpOrders = activeOrders.filter(order => order.status === 'submitted' && order.erpStatus === 'failed')
  const pendingErpOrders = activeOrders.filter(order => order.status === 'submitted' && order.erpStatus === 'pending')
  const awaitingPaymentOrders = activeOrders.filter(order => order.paymentStatus === 'pending' || order.paymentStatus === 'failed')

  const nextDeliveryOrders = activeOrders
    .filter(order => order.status === 'submitted' && order.requestedDeliveryDate >= today)
    .sort((left, right) => {
      if (left.requestedDeliveryDate === right.requestedDeliveryDate) {
        return left.requestedDeliveryTime.localeCompare(right.requestedDeliveryTime)
      }

      return left.requestedDeliveryDate.localeCompare(right.requestedDeliveryDate)
    })

  const nextDeliveryDate = nextDeliveryOrders[0]?.requestedDeliveryDate ?? null
  const nextDeliveryCount = nextDeliveryDate
    ? nextDeliveryOrders.filter(order => order.requestedDeliveryDate === nextDeliveryDate).length
    : 0

  const lastErpActivity = latestExportRows[0]
  const erpHealth = failedErpOrders.length > 0
    ? 'attention'
    : pendingErpOrders.length > 0
      ? 'busy'
      : 'healthy'

  return {
    ordersTodayCount: ordersToday.length,
    needsAttentionCount: failedErpOrders.length + awaitingPaymentOrders.length,
    failedErpCount: failedErpOrders.length,
    pendingErpCount: pendingErpOrders.length,
    awaitingPaymentCount: awaitingPaymentOrders.length,
    nextDeliveryDate,
    nextDeliveryCount,
    lastErpActivityAt: lastErpActivity?.updatedAt.toISOString() ?? null,
    lastErpActivityStatus: lastErpActivity?.status ?? null,
    erpHealth,
    recentOrders: orders.slice(0, 5)
  }
}
