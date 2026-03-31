import type { H3Event } from 'h3'
import { verify } from 'argon2'
import { and, eq } from 'drizzle-orm'
import type { SafeUser } from '~~/shared/auth/types'
import { authIdentities, localCredentials, users } from '~~/drizzle/schema'
import { createSession, getSessionRecord, revokeSession } from '~~/server/utils/auth/session'
import { useDb } from '~~/server/utils/db/client'

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function toSafeUser(user: typeof users.$inferSelect): SafeUser {
  return {
    id: user.id,
    clientId: user.clientId,
    role: user.role,
    email: user.email,
    fullName: user.fullName
  }
}

async function findUserByEmail(email: string) {
  const [user] = await useDb()
    .select()
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1)

  return user || null
}

export async function loginWithPassword(event: H3Event, email: string, password: string) {
  const normalizedEmail = normalizeEmail(email)
  const [row] = await useDb()
    .select({
      user: users,
      credentials: localCredentials,
      identity: authIdentities
    })
    .from(users)
    .innerJoin(localCredentials, eq(localCredentials.userId, users.id))
    .innerJoin(authIdentities, and(
      eq(authIdentities.userId, users.id),
      eq(authIdentities.provider, 'local')
    ))
    .where(eq(users.email, normalizedEmail))
    .limit(1)

  if (!row || !row.user.isActive) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials'
    })
  }

  const passwordMatches = await verify(row.credentials.passwordHash, password)

  if (!passwordMatches) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials'
    })
  }

  await useDb()
    .update(users)
    .set({
      updatedAt: new Date()
    })
    .where(eq(users.id, row.user.id))

  const session = await createSession(event, row.user.id)

  return {
    user: toSafeUser(row.user),
    expiresAt: session.expiresAt.toISOString()
  }
}

export async function loginWithMock(event: H3Event, email: string) {
  const user = await findUserByEmail(email)

  if (!user || !user.isActive) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials'
    })
  }

  const session = await createSession(event, user.id)

  return {
    user: toSafeUser(user),
    expiresAt: session.expiresAt.toISOString()
  }
}

export async function getCurrentUser(event: H3Event): Promise<SafeUser | null> {
  const authState = await getCurrentAuthState(event)

  return authState?.user || null
}

export async function getCurrentAuthState(event: H3Event) {
  const session = await getSessionRecord(event)

  if (!session) {
    return null
  }

  const [user] = await useDb()
    .select()
    .from(users)
    .where(and(
      eq(users.id, session.userId),
      eq(users.isActive, true)
    ))
    .limit(1)

  if (!user) {
    return null
  }

  return {
    user: toSafeUser(user),
    expiresAt: session.expiresAt.toISOString()
  }
}

export async function logout(event: H3Event) {
  await revokeSession(event)
}
