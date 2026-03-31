import { getRouterParam } from 'h3'
import { removeCartItem } from '~~/server/services/cart/cart-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const cartItemId = getRouterParam(event, 'id')

  if (!cartItemId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing cart item id'
    })
  }

  return removeCartItem(user, cartItemId)
})
