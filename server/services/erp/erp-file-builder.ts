export function buildMockErpPayload(orderId: string) {
  return {
    orderId,
    generatedAt: new Date().toISOString()
  }
}
