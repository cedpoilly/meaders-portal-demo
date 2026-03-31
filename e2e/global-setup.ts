import { execSync } from 'node:child_process'

export default async function globalSetup() {
  const env = {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/meaders',
    AUTH_PROVIDER: process.env.AUTH_PROVIDER || 'local',
    SESSION_SECRET: process.env.SESSION_SECRET || 'change-me',
    PAYMENT_PROVIDER: 'mock',
    ERP_EXPORT_ENABLED: 'false'
  }

  execSync('pnpm db:migrate', {
    stdio: 'inherit',
    env
  })

  execSync('pnpm db:seed', {
    stdio: 'inherit',
    env
  })
}
