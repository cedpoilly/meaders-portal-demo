import { randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import type { SafeUser } from '~~/shared/auth/types'
import type { CartSnapshot } from '~~/shared/cart/types'
import {
  cartItems,
  carts,
  deliveryTypes,
  productForms,
  products,
  productVariants
} from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

async function getOrCreateCart(user: SafeUser) {
  if (!user.clientId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Only client users can own carts.'
    })
  }

  const [existingCart] = await useDb()
    .select()
    .from(carts)
    .where(eq(carts.userId, user.id))
    .limit(1)

  if (existingCart) {
    return existingCart
  }

  const [createdCart] = await useDb()
    .insert(carts)
    .values({
      userId: user.id,
      clientId: user.clientId
    })
    .returning()

  if (!createdCart) {
    throw new Error('Unable to create cart.')
  }

  return createdCart
}

async function getVariantForCart(productVariantId: string) {
  const [variant] = await useDb()
    .select({
      id: productVariants.id,
      productId: products.id,
      productName: products.name,
      sku: products.sku,
      formName: productForms.name,
      deliveryTypeName: deliveryTypes.name,
      currency: productVariants.currency,
      price: productVariants.price
    })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .innerJoin(productForms, eq(productForms.id, productVariants.formId))
    .innerJoin(deliveryTypes, eq(deliveryTypes.id, productVariants.deliveryTypeId))
    .where(eq(productVariants.id, productVariantId))
    .limit(1)

  if (!variant) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Product variant not found'
    })
  }

  return variant
}

async function buildCartSnapshot(cartId: string): Promise<CartSnapshot> {
  const rows = await useDb()
    .select({
      id: cartItems.id,
      cartId: cartItems.cartId,
      quantity: cartItems.quantity,
      productId: productVariants.productId,
      productName: cartItems.productNameSnapshot,
      formName: cartItems.formNameSnapshot,
      deliveryTypeName: cartItems.deliveryTypeNameSnapshot,
      unitPrice: cartItems.unitPriceSnapshot,
      currency: cartItems.currencySnapshot,
      variantId: cartItems.productVariantId
    })
    .from(cartItems)
    .innerJoin(productVariants, eq(productVariants.id, cartItems.productVariantId))
    .where(eq(cartItems.cartId, cartId))

  const items = rows.map(row => ({
    id: row.id,
    productId: row.productId,
    productName: row.productName,
    quantity: Number(row.quantity),
    variant: {
      id: row.variantId,
      formName: row.formName,
      deliveryTypeName: row.deliveryTypeName,
      currency: row.currency,
      price: Number(row.unitPrice)
    }
  }))

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.variant.price, 0)

  return {
    id: cartId,
    items,
    totals: {
      subtotal,
      total: subtotal
    }
  }
}

export async function getCart(user: SafeUser) {
  const cart = await getOrCreateCart(user)
  return buildCartSnapshot(cart.id)
}

export async function addCartItem(user: SafeUser, productVariantId: string, quantity: number) {
  const cart = await getOrCreateCart(user)
  const variant = await getVariantForCart(productVariantId)
  const [existingItem] = await useDb()
    .select()
    .from(cartItems)
    .where(and(
      eq(cartItems.cartId, cart.id),
      eq(cartItems.productVariantId, productVariantId)
    ))
    .limit(1)

  if (existingItem) {
    await useDb()
      .update(cartItems)
      .set({
        quantity: String(Number(existingItem.quantity) + quantity),
        updatedAt: new Date()
      })
      .where(eq(cartItems.id, existingItem.id))
  }
  else {
    await useDb()
      .insert(cartItems)
      .values({
        cartId: cart.id,
        productVariantId,
        quantity: String(quantity),
        productNameSnapshot: variant.productName,
        skuSnapshot: variant.sku,
        formNameSnapshot: variant.formName,
        deliveryTypeNameSnapshot: variant.deliveryTypeName,
        unitPriceSnapshot: String(Number(variant.price)),
        currencySnapshot: variant.currency
      })
  }

  return buildCartSnapshot(cart.id)
}

export async function updateCartItem(user: SafeUser, cartItemId: string, quantity: number) {
  const cart = await getOrCreateCart(user)
  const [existingItem] = await useDb()
    .select()
    .from(cartItems)
    .where(and(
      eq(cartItems.id, cartItemId),
      eq(cartItems.cartId, cart.id)
    ))
    .limit(1)

  if (!existingItem) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Cart item not found'
    })
  }

  await useDb()
    .update(cartItems)
    .set({
      quantity: String(quantity),
      updatedAt: new Date()
    })
    .where(eq(cartItems.id, existingItem.id))

  return buildCartSnapshot(cart.id)
}

export async function removeCartItem(user: SafeUser, cartItemId: string) {
  const cart = await getOrCreateCart(user)

  await useDb()
    .delete(cartItems)
    .where(and(
      eq(cartItems.id, cartItemId),
      eq(cartItems.cartId, cart.id)
    ))

  return buildCartSnapshot(cart.id)
}

export async function clearCart(user: SafeUser) {
  const cart = await getOrCreateCart(user)

  await useDb()
    .delete(cartItems)
    .where(eq(cartItems.cartId, cart.id))

  return buildCartSnapshot(cart.id)
}
