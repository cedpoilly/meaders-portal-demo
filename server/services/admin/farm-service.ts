import { asc, eq } from 'drizzle-orm'
import type { AdminFarmListItem } from '~~/shared/admin/types'
import { clients, farms } from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

function normalizeOptionalText(value: string | undefined) {
  return value?.trim() ? value.trim() : null
}

function mapFarmWriteError(caughtError: unknown): never {
  const postgresError = caughtError as { code?: string, detail?: string }

  if (postgresError?.code === '23505') {
    throw createError({
      statusCode: 409,
      statusMessage: postgresError.detail || 'A farm with the same unique value already exists.'
    })
  }

  throw caughtError
}

export async function listAdminFarms(): Promise<AdminFarmListItem[]> {
  const rows = await useDb()
    .select({
      id: farms.id,
      clientId: farms.clientId,
      clientName: clients.name,
      name: farms.name,
      addressText: farms.addressText,
      contactName: farms.contactName,
      contactPhone: farms.contactPhone,
      erpCode: farms.erpCode,
      isActive: farms.isActive
    })
    .from(farms)
    .innerJoin(clients, eq(clients.id, farms.clientId))
    .orderBy(asc(clients.name), asc(farms.name))

  return rows.map(row => ({
    id: row.id,
    clientId: row.clientId,
    clientName: row.clientName,
    name: row.name,
    addressText: row.addressText,
    contactName: row.contactName || undefined,
    contactPhone: row.contactPhone || undefined,
    erpCode: row.erpCode || undefined,
    isActive: row.isActive
  }))
}

export async function listFarms() {
  return useDb()
    .select({
      id: farms.id,
      clientId: farms.clientId,
      name: farms.name,
      addressText: farms.addressText
    })
    .from(farms)
    .where(eq(farms.isActive, true))
    .orderBy(asc(farms.name))
}

export async function createFarm(payload: {
  clientId: string
  name: string
  addressText: string
  contactName?: string
  contactPhone?: string
  erpCode?: string
  isActive: boolean
}) {
  try {
    const [farm] = await useDb()
      .insert(farms)
      .values({
        clientId: payload.clientId,
        name: payload.name.trim(),
        addressText: payload.addressText.trim(),
        contactName: normalizeOptionalText(payload.contactName),
        contactPhone: normalizeOptionalText(payload.contactPhone),
        erpCode: normalizeOptionalText(payload.erpCode),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .returning()

    return farm || null
  }
  catch (caughtError) {
    mapFarmWriteError(caughtError)
  }
}

export async function updateFarm(id: string, payload: {
  clientId: string
  name: string
  addressText: string
  contactName?: string
  contactPhone?: string
  erpCode?: string
  isActive: boolean
}) {
  try {
    const [farm] = await useDb()
      .update(farms)
      .set({
        clientId: payload.clientId,
        name: payload.name.trim(),
        addressText: payload.addressText.trim(),
        contactName: normalizeOptionalText(payload.contactName),
        contactPhone: normalizeOptionalText(payload.contactPhone),
        erpCode: normalizeOptionalText(payload.erpCode),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .where(eq(farms.id, id))
      .returning()

    if (!farm) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Farm not found.'
      })
    }

    return farm
  }
  catch (caughtError) {
    mapFarmWriteError(caughtError)
  }
}

export async function deleteFarm(id: string) {
  const [farm] = await useDb()
    .update(farms)
    .set({
      isActive: false,
      updatedAt: new Date()
    })
    .where(eq(farms.id, id))
    .returning()

  if (!farm) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Farm not found.'
    })
  }

  return farm
}
