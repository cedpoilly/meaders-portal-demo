import { asc, eq } from 'drizzle-orm'
import type { AdminClientListItem } from '~~/shared/admin/types'
import { clients, farms, users } from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

function normalizeOptionalText(value: string | undefined) {
  return value?.trim() ? value.trim() : null
}

function mapClientWriteError(caughtError: unknown): never {
  const postgresError = caughtError as { code?: string, detail?: string }

  if (postgresError?.code === '23505') {
    throw createError({
      statusCode: 409,
      statusMessage: postgresError.detail || 'A client with the same unique value already exists.'
    })
  }

  throw caughtError
}

export async function listClients(): Promise<AdminClientListItem[]> {
  const [clientRows, farmRows, userRows] = await Promise.all([
    useDb()
      .select()
      .from(clients)
      .orderBy(asc(clients.name)),
    useDb()
      .select({
        id: farms.id,
        clientId: farms.clientId
      })
      .from(farms)
      .where(eq(farms.isActive, true)),
    useDb()
      .select({
        id: users.id,
        clientId: users.clientId
      })
      .from(users)
      .where(eq(users.isActive, true))
  ])

  const farmCountByClientId = new Map<string, number>()
  const userCountByClientId = new Map<string, number>()

  for (const farm of farmRows) {
    farmCountByClientId.set(farm.clientId, (farmCountByClientId.get(farm.clientId) || 0) + 1)
  }

  for (const user of userRows) {
    if (!user.clientId) {
      continue
    }

    userCountByClientId.set(user.clientId, (userCountByClientId.get(user.clientId) || 0) + 1)
  }

  return clientRows.map(client => ({
    id: client.id,
    name: client.name,
    erpCode: client.erpCode || undefined,
    isActive: client.isActive,
    farmsCount: farmCountByClientId.get(client.id) || 0,
    usersCount: userCountByClientId.get(client.id) || 0
  }))
}

export async function createClient(payload: {
  name: string
  erpCode?: string
  isActive: boolean
}) {
  try {
    const [client] = await useDb()
      .insert(clients)
      .values({
        name: payload.name.trim(),
        erpCode: normalizeOptionalText(payload.erpCode),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .returning()

    return client || null
  }
  catch (caughtError) {
    mapClientWriteError(caughtError)
  }
}

export async function updateClient(id: string, payload: {
  name: string
  erpCode?: string
  isActive: boolean
}) {
  try {
    const [client] = await useDb()
      .update(clients)
      .set({
        name: payload.name.trim(),
        erpCode: normalizeOptionalText(payload.erpCode),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .where(eq(clients.id, id))
      .returning()

    if (!client) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Client not found.'
      })
    }

    return client
  }
  catch (caughtError) {
    mapClientWriteError(caughtError)
  }
}
