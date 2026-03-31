export type UserRole = 'customer_user' | 'internal_admin'

export interface SafeUser {
  id: string
  clientId: string | null
  role: UserRole
  email: string
  fullName: string
}
