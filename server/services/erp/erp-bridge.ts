export async function writeMockErpFile(orderId: string) {
  return {
    orderId,
    status: 'pending'
  }
}
