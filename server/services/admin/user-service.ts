import { hash } from 'argon2'
import { asc, eq } from 'drizzle-orm'
import type { AdminUserListItem } from '~~/shared/admin/types'
import { authIdentities, localCredentials, users, clients } from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function normalizeOptionalText(value: string | undefined | null) {
  return value?.trim() ? value.trim() : null
}

function resolveClientId(role: 'customer_user' | 'internal_admin', clientId?: string | null) {
  if (role === 'internal_admin') {
    return null
  }

  if (!clientId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Customer users must belong to a client.'
    })
  }

  return clientId
}

function mapUserWriteError(caughtError: unknown): never {
  const postgresError = caughtError as { code?: string, detail?: string }

  if (postgresError?.code === '23505') {
    throw createError({
      statusCode: 409,
      statusMessage: postgresError.detail || 'A user with the same unique value already exists.'
    })
  }

  throw caughtError
}

export async function listUsers(): Promise<AdminUserListItem[]> {
  const rows = await useDb()
    .select({
      id: users.id,
      clientId: users.clientId,
      clientName: clients.name,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      isActive: users.isActive
    })
    .from(users)
    .leftJoin(clients, eq(clients.id, users.clientId))
    .orderBy(asc(users.role), asc(users.fullName))

  return rows.map(row => ({
    id: row.id,
    clientId: row.clientId,
    clientName: row.clientName || null,
    fullName: row.fullName,
    email: row.email,
    role: row.role,
    isActive: row.isActive
  }))
}

export async function createUser(payload: {
  clientId?: string | null
  fullName: string
  email: string
  role: 'customer_user' | 'internal_admin'
  isActive: boolean
  password: string
}) {
  const clientId = resolveClientId(payload.role, payload.clientId)
  const normalizedEmail = normalizeEmail(payload.email)
  const passwordHash = await hash(payload.password)

  try {
    const [createdUser] = await useDb().transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          clientId,
          role: payload.role,
          email: normalizedEmail,
          fullName: payload.fullName.trim(),
          isActive: payload.isActive,
          updatedAt: new Date()
        })
        .returning()

      if (!user) {
        throw new Error('User could not be created.')
      }

      await tx.insert(authIdentities).values({
        userId: user.id,
        provider: 'local',
        providerUserId: normalizedEmail,
        email: normalizedEmail,
        emailVerified: true
      })

      await tx.insert(localCredentials).values({
        userId: user.id,
        passwordHash
      })

      return [user]
    })

    return createdUser || null
  }
  catch (caughtError) {
    mapUserWriteError(caughtError)
  }
}

export async function updateUser(id: string, payload: {
  clientId?: string | null
  fullName: string
  email: string
  role: 'customer_user' | 'internal_admin'
  isActive: boolean
  password?: string
}) {
  const clientId = resolveClientId(payload.role, payload.clientId)
  const normalizedEmail = normalizeEmail(payload.email)
  const nextPasswordHash = normalizeOptionalText(payload.password) ? await hash(payload.password!.trim()) : null

  try {
    const [updatedUser] = await useDb().transaction(async (tx) => {
      const [user] = await tx
        .update(users)
        .set({
          clientId,
          role: payload.role,
          email: normalizedEmail,
          fullName: payload.fullName.trim(),
          isActive: payload.isActive,
          updatedAt: new Date()
        })
        .where(eq(users.id, id))
        .returning()

      if (!user) {
        throw createError({
          statusCode: 404,
          statusMessage: 'User not found.'
        })
      }

      await tx
        .update(authIdentities)
        .set({
          providerUserId: normalizedEmail,
          email: normalizedEmail
        })
        .where(eq(authIdentities.userId, id))

      if (nextPasswordHash) {
        await tx
          .update(localCredentials)
          .set({
            passwordHash: nextPasswordHash,
            updatedAt: new Date()
          })
          .where(eq(localCredentials.userId, id))
      }

      return [user]
    })

    return updatedUser || null
  }
  catch (caughtError) {
    mapUserWriteError(caughtError)
  }
}
