import { defineConfig, devices } from '@playwright/test'

const DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/meaders'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'retain-on-failure'
  },
  globalSetup: './e2e/global-setup.ts',
  webServer: {
    command: 'pnpm dev --host 127.0.0.1 --port 4174',
    url: 'http://127.0.0.1:4174/login',
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      DATABASE_URL,
      AUTH_PROVIDER: process.env.AUTH_PROVIDER || 'local',
      SESSION_SECRET: process.env.SESSION_SECRET || 'change-me',
      SESSION_TTL_HOURS: process.env.SESSION_TTL_HOURS || '168',
      PAYMENT_PROVIDER: 'mock',
      ERP_EXPORT_ENABLED: 'false'
    }
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    }
  ]
})
