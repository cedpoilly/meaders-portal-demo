import { getCart } from '~~/server/services/cart/cart-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return getCart(user)
})
