import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateCartItem } from '~~/server/services/cart/cart-service'
import { requireUser } from '~~/server/utils/auth/require-user'

const updateCartItemSchema = z.object({
  quantity: z.number().positive()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const cartItemId = getRouterParam(event, 'id')

  if (!cartItemId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing cart item id'
    })
  }

  const body = updateCartItemSchema.parse(await readBody(event))
  return updateCartItem(user, cartItemId, body.quantity)
})
