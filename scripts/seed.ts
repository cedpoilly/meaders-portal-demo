import { hash } from 'argon2'
import postgres from 'postgres'
import { randomUUID } from 'node:crypto'

type SeedIds = {
  clientId: string
  adminUserId: string
  customerUserId: string
  categoryIds: Record<string, string>
  productFormIds: Record<string, string>
  deliveryTypeIds: Record<string, string>
  productIds: Record<string, string>
  variantIds: Record<string, string>
  farmId: string
  cartId: string
  orderIds: Record<string, string>
}

const PROTOTYPE_ADMIN_EMAIL = 'admin@meaders.test'
const PROTOTYPE_CUSTOMER_EMAIL = 'buyer@acme.test'
const PROTOTYPE_PASSWORD = 'prototype'

function requireDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to seed the database.')
  }

  return databaseUrl
}

async function truncateDatabase(sql: postgres.Sql) {
  await sql`
    TRUNCATE TABLE
      cart_items,
      carts,
      order_items,
      orders,
      payment_attempts,
      erp_exports,
      password_reset_tokens,
      sessions,
      local_credentials,
      auth_identities,
      users,
      farms,
      product_variants,
      products,
      categories,
      product_forms,
      delivery_types,
      clients
    RESTART IDENTITY CASCADE
  `
}

function createIds(): SeedIds {
  const categoryIds = {
    layers: randomUUID(),
    broilers: randomUUID(),
    pigs: randomUUID()
  }

  const productFormIds = {
    pellets: randomUUID(),
    mash: randomUUID(),
    crumbs: randomUUID()
  }

  const deliveryTypeIds = {
    bags: randomUUID(),
    bulk: randomUUID()
  }

  const productIds = {
    layerFeed: randomUUID(),
    broilerStarter: randomUUID(),
    pigGrower: randomUUID()
  }

  const variantIds = {
    layerPelletsBags: randomUUID(),
    layerMashBulk: randomUUID(),
    broilerCrumbsBags: randomUUID(),
    pigPelletsBags: randomUUID()
  }

  return {
    clientId: randomUUID(),
    adminUserId: randomUUID(),
    customerUserId: randomUUID(),
    categoryIds,
    productFormIds,
    deliveryTypeIds,
    productIds,
    variantIds,
    farmId: randomUUID(),
    cartId: randomUUID(),
    orderIds: {
      failedErp: randomUUID(),
      exportedErp: randomUUID()
    }
  }
}

async function main() {
  const sql = postgres(requireDatabaseUrl(), {
    max: 1,
    prepare: false
  })

  const ids = createIds()
  const adminPasswordHash = await hash(PROTOTYPE_PASSWORD)
  const customerPasswordHash = await hash(PROTOTYPE_PASSWORD)

  try {
    await truncateDatabase(sql)

    await sql`
      INSERT INTO clients (id, name, erp_code, is_active)
      VALUES (${ids.clientId}, 'Acme Farms Ltd', 'ACME', true)
    `

    await sql`
      INSERT INTO users (id, client_id, role, email, full_name, is_active)
      VALUES
        (${ids.adminUserId}, null, 'internal_admin', ${PROTOTYPE_ADMIN_EMAIL}, 'Operations Admin', true),
        (${ids.customerUserId}, ${ids.clientId}, 'customer_user', ${PROTOTYPE_CUSTOMER_EMAIL}, 'Jane Doe', true)
    `

    await sql`
      INSERT INTO auth_identities (id, user_id, provider, provider_user_id, email, email_verified)
      VALUES
        (${randomUUID()}, ${ids.adminUserId}, 'local', ${PROTOTYPE_ADMIN_EMAIL}, ${PROTOTYPE_ADMIN_EMAIL}, true),
        (${randomUUID()}, ${ids.customerUserId}, 'local', ${PROTOTYPE_CUSTOMER_EMAIL}, ${PROTOTYPE_CUSTOMER_EMAIL}, true)
    `

    await sql`
      INSERT INTO local_credentials (user_id, password_hash)
      VALUES
        (${ids.adminUserId}, ${adminPasswordHash}),
        (${ids.customerUserId}, ${customerPasswordHash})
    `

    await sql`
      INSERT INTO categories (id, name, slug, sort_order, is_active)
      VALUES
        (${ids.categoryIds.layers}, 'Layers', 'layers', 1, true),
        (${ids.categoryIds.broilers}, 'Broilers', 'broilers', 2, true),
        (${ids.categoryIds.pigs}, 'Pigs', 'pigs', 3, true)
    `

    await sql`
      INSERT INTO product_forms (id, code, name, is_active)
      VALUES
        (${ids.productFormIds.pellets}, 'pellets', 'Pellets', true),
        (${ids.productFormIds.mash}, 'mash', 'Mash', true),
        (${ids.productFormIds.crumbs}, 'crumbs', 'Crumbs', true)
    `

    await sql`
      INSERT INTO delivery_types (id, code, name, is_active)
      VALUES
        (${ids.deliveryTypeIds.bags}, 'bags', 'Bags', true),
        (${ids.deliveryTypeIds.bulk}, 'bulk', 'Bulk', true)
    `

    await sql`
      INSERT INTO products (id, category_id, sku, name, description, base_unit, is_active)
      VALUES
        (${ids.productIds.layerFeed}, ${ids.categoryIds.layers}, 'FD-001', 'Layer Feed Premium', 'Balanced feed for laying hens.', 'kg', true),
        (${ids.productIds.broilerStarter}, ${ids.categoryIds.broilers}, 'FD-002', 'Broiler Starter', 'Starter feed for broiler growth.', 'kg', true),
        (${ids.productIds.pigGrower}, ${ids.categoryIds.pigs}, 'FD-003', 'Pig Grower Plus', 'High-energy ration for growth stages.', 'kg', true)
    `

    await sql`
      INSERT INTO product_variants (id, product_id, form_id, delivery_type_id, erp_code, currency, price, is_active)
      VALUES
        (${ids.variantIds.layerPelletsBags}, ${ids.productIds.layerFeed}, ${ids.productFormIds.pellets}, ${ids.deliveryTypeIds.bags}, 'FD-001-PB', 'MUR', 850, true),
        (${ids.variantIds.layerMashBulk}, ${ids.productIds.layerFeed}, ${ids.productFormIds.mash}, ${ids.deliveryTypeIds.bulk}, 'FD-001-MB', 'MUR', 820, true),
        (${ids.variantIds.broilerCrumbsBags}, ${ids.productIds.broilerStarter}, ${ids.productFormIds.crumbs}, ${ids.deliveryTypeIds.bags}, 'FD-002-CB', 'MUR', 910, true),
        (${ids.variantIds.pigPelletsBags}, ${ids.productIds.pigGrower}, ${ids.productFormIds.pellets}, ${ids.deliveryTypeIds.bags}, 'FD-003-PB', 'MUR', 780, true)
    `

    await sql`
      INSERT INTO farms (id, client_id, name, address_text, contact_name, contact_phone, erp_code, is_active)
      VALUES
        (${ids.farmId}, ${ids.clientId}, 'North Farm', 'North silo, central road, Mauritius', 'Jane Doe', '12345678', 'FARM-NORTH', true)
    `

    await sql`
      INSERT INTO carts (id, user_id, client_id)
      VALUES (${ids.cartId}, ${ids.customerUserId}, ${ids.clientId})
    `

    await sql`
      INSERT INTO cart_items (
        id,
        cart_id,
        product_variant_id,
        quantity,
        product_name_snapshot,
        sku_snapshot,
        form_name_snapshot,
        delivery_type_name_snapshot,
        unit_price_snapshot,
        currency_snapshot
      )
      VALUES
        (
          ${randomUUID()},
          ${ids.cartId},
          ${ids.variantIds.layerPelletsBags},
          2.5,
          'Layer Feed Premium',
          'FD-001',
          'Pellets',
          'Bags',
          850,
          'MUR'
        ),
        (
          ${randomUUID()},
          ${ids.cartId},
          ${ids.variantIds.broilerCrumbsBags},
          1,
          'Broiler Starter',
          'FD-002',
          'Crumbs',
          'Bags',
          910,
          'MUR'
        )
    `

    await sql`
      INSERT INTO orders (
        id,
        order_number,
        client_id,
        created_by_user_id,
        status,
        payment_status,
        erp_status,
        currency,
        subtotal,
        total,
        requested_delivery_date,
        requested_delivery_time,
        farm_id,
        delivery_place_snapshot,
        delivery_address_snapshot,
        delivery_note,
        submitted_at
      )
      VALUES
        (
          ${ids.orderIds.failedErp},
          'MDR-DEMO-FAILED',
          ${ids.clientId},
          ${ids.customerUserId},
          'submitted',
          'paid',
          'failed',
          'MUR',
          2125,
          2125,
          '2026-03-28',
          '08:30',
          ${ids.farmId},
          'North Farm',
          'North silo, central road, Mauritius',
          'Gate access required before unloading.',
          NOW()
        ),
        (
          ${ids.orderIds.exportedErp},
          'MDR-DEMO-EXPORTED',
          ${ids.clientId},
          ${ids.customerUserId},
          'submitted',
          'paid',
          'exported',
          'MUR',
          910,
          910,
          '2026-03-29',
          '10:00',
          ${ids.farmId},
          'North Farm',
          'North silo, central road, Mauritius',
          'Leave delivery slip with farm office.',
          NOW()
        )
    `

    await sql`
      INSERT INTO order_items (
        id,
        order_id,
        product_variant_id,
        product_name_snapshot,
        sku_snapshot,
        form_name_snapshot,
        delivery_type_name_snapshot,
        unit_price,
        quantity,
        line_total
      )
      VALUES
        (
          ${randomUUID()},
          ${ids.orderIds.failedErp},
          ${ids.variantIds.layerPelletsBags},
          'Layer Feed Premium',
          'FD-001',
          'Pellets',
          'Bags',
          850,
          2.5,
          2125
        ),
        (
          ${randomUUID()},
          ${ids.orderIds.exportedErp},
          ${ids.variantIds.broilerCrumbsBags},
          'Broiler Starter',
          'FD-002',
          'Crumbs',
          'Bags',
          910,
          1,
          910
        )
    `

    await sql`
      INSERT INTO erp_exports (
        id,
        order_id,
        action,
        status,
        payload_json,
        file_name,
        attempt_count,
        last_error,
        exported_at
      )
      VALUES
        (
          ${randomUUID()},
          ${ids.orderIds.failedErp},
          'create',
          'failed',
          ${JSON.stringify({
            orderNumber: 'MDR-DEMO-FAILED',
            farmName: 'North Farm',
            requestedDeliveryDate: '2026-03-28',
            requestedDeliveryTime: '08:30',
            itemCount: 1
          })}::jsonb,
          null,
          1,
          'Bridge directory was unavailable during prototype export.',
          null
        ),
        (
          ${randomUUID()},
          ${ids.orderIds.exportedErp},
          'create',
          'exported',
          ${JSON.stringify({
            orderNumber: 'MDR-DEMO-EXPORTED',
            farmName: 'North Farm',
            requestedDeliveryDate: '2026-03-29',
            requestedDeliveryTime: '10:00',
            itemCount: 1
          })}::jsonb,
          'MDR-DEMO-EXPORTED.txt',
          1,
          null,
          NOW()
        )
    `

    console.log('Seed completed.')
    console.log(`Admin login: ${PROTOTYPE_ADMIN_EMAIL} / ${PROTOTYPE_PASSWORD}`)
    console.log(`Customer login: ${PROTOTYPE_CUSTOMER_EMAIL} / ${PROTOTYPE_PASSWORD}`)
  }
  finally {
    await sql.end({ timeout: 5 })
  }
}

await main()
