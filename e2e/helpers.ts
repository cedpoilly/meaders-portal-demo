import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export async function loginAsCustomer(page: Page) {
  const response = await page.request.post('/api/auth/login', {
    data: {
      email: 'buyer@acme.test',
      password: 'prototype'
    }
  })

  expect(response.ok()).toBeTruthy()

  await page.goto('/catalog')
  await expect(page).toHaveURL(/\/catalog$/)
}

export async function loginAsAdmin(page: Page) {
  const response = await page.request.post('/api/auth/login', {
    data: {
      email: 'admin@meaders.test',
      password: 'prototype'
    }
  })

  expect(response.ok()).toBeTruthy()

  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin$/)
}
