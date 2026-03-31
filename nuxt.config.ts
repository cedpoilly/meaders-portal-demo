import process from 'node:process'
import { DEMO_STATIC_ROUTES } from './shared/common/demo-seed'

const isDemoMode = process.env.DEMO_MODE === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2026-03-26',
  devtools: { enabled: true },
  ssr: !isDemoMode,
  colorMode: {
    preference: 'light',
    fallback: 'light',
    storageKey: 'meaders-color-mode'
  },
  app: {
    pageTransition: {
      name: 'route-fade',
      mode: 'out-in'
    },
    head: {
      title: 'Meaders Portal',
      titleTemplate: '%s · Meaders Portal',
      htmlAttrs: {
        lang: 'en'
      }
    }
  },
  modules: ['@nuxt/ui'],
  components: [
    {
      path: './app/components',
      pathPrefix: false
    }
  ],
  css: ['~/assets/css/main.css'],
  experimental: {
    typedPages: true
  },
  typescript: {
    strict: true,
    typeCheck: false
  },
  runtimeConfig: {
    authProvider: process.env.AUTH_PROVIDER || 'local',
    sessionSecret: process.env.SESSION_SECRET || '',
    sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || 168),
    databaseUrl: process.env.DATABASE_URL || '',
    erpExportEnabled: process.env.ERP_EXPORT_ENABLED === 'true',
    erpExportDirectory: process.env.ERP_EXPORT_DIRECTORY || '',
    paymentProvider: process.env.PAYMENT_PROVIDER || 'mock',
    mipsMerchantId: process.env.MIPS_MERCHANT_ID || '',
    mipsApiKey: process.env.MIPS_API_KEY || '',
    public: {
      appName: 'Meaders Portal',
      demoMode: isDemoMode
    }
  },
  nitro: {
    prerender: {
      routes: isDemoMode ? DEMO_STATIC_ROUTES : []
    }
  }
})
