import type { H3Event } from 'h3'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { deleteCookie, getCookie, getHeader, getRequestIP, setCookie } from 'h3'
import { sessions } from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

const COOKIE_NAME = 'meaders_session'

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge
  } as const
}

export function getSessionToken(event: H3Event) {
  return getCookie(event, COOKIE_NAME) || null
}

export async function createSession(event: H3Event, userId: string) {
  const token = `v1.${randomBytes(32).toString('base64url')}`
  const runtimeConfig = useRuntimeConfig()
  const ttlHours = Number(runtimeConfig.sessionTtlHours || 168)
  const maxAge = ttlHours * 60 * 60
  const expiresAt = new Date(Date.now() + maxAge * 1000)

  await useDb().insert(sessions).values({
    id: randomUUID(),
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    ip: getRequestIP(event, { xForwardedFor: true }) || null,
    userAgent: getHeader(event, 'user-agent') || null
  })

  setCookie(event, COOKIE_NAME, token, getCookieOptions(maxAge))

  return {
    expiresAt
  }
}

export async function getSessionRecord(event: H3Event) {
  const token = getSessionToken(event)

  if (!token) {
    return null
  }

  const [session] = await useDb()
    .select()
    .from(sessions)
    .where(and(
      eq(sessions.tokenHash, hashToken(token)),
      isNull(sessions.revokedAt),
      gt(sessions.expiresAt, new Date())
    ))
    .limit(1)

  return session || null
}

export async function revokeSession(event: H3Event) {
  const token = getSessionToken(event)

  if (token) {
    await useDb()
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(eq(sessions.tokenHash, hashToken(token)))
  }

  deleteCookie(event, COOKIE_NAME, { path: '/' })
}
