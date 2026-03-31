import { readBody } from 'h3'
import { z } from 'zod'
import { addCartItem } from '~~/server/services/cart/cart-service'
import { requireUser } from '~~/server/utils/auth/require-user'

const addCartItemSchema = z.object({
  productVariantId: z.uuid(),
  quantity: z.number().positive()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = addCartItemSchema.parse(await readBody(event))

  return addCartItem(user, body.productVariantId, body.quantity)
})
