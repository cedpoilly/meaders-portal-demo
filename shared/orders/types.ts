export interface OrderListItem {
  id: string
  orderNumber: string
  clientId: string
  clientName: string
  farmName: string
  createdAt: string
  requestedDeliveryDate: string
  requestedDeliveryTime: string
  total: number
  currency: string
  status: 'awaiting_payment' | 'submitted' | 'cancelled' | 'deleted'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled'
  erpStatus: 'pending' | 'exported' | 'failed'
  createdByName: string
}

export interface OrderDetail extends OrderListItem {
  deliveryNote?: string
  items: {
    id: string
    productName: string
    formName: string
    deliveryTypeName: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }[]
}
