import { expect, test } from '@playwright/test'
import { loginAsAdmin } from './helpers'

test('admin can create, edit, and deactivate a category', async ({ page }) => {
  const stamp = Date.now()
  const categoryName = `Layers ${stamp}`
  const updatedCategoryName = `Layers ${stamp} Updated`

  await loginAsAdmin(page)
  await page.goto('/admin/categories')
  await page.waitForTimeout(500)

  await page.getByRole('button', { name: 'New category' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Category name').fill(categoryName)
  await page.getByLabel('Slug').fill(`layers-${stamp}`)
  await page.getByLabel('Sort order').fill('9')
  await page.getByRole('button', { name: 'Create category' }).click()

  await expect(page.getByText(categoryName)).toBeVisible()

  const row = page.locator('.touch-row').filter({ hasText: categoryName }).first()
  await row.getByRole('button', { name: 'Edit' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Category name').fill(updatedCategoryName)
  await page.getByRole('button', { name: 'Save category' }).click()

  await expect(page.getByText(updatedCategoryName)).toBeVisible()

  const updatedRow = page.locator('.touch-row').filter({ hasText: updatedCategoryName }).first()
  await updatedRow.getByRole('button', { name: 'Deactivate' }).click()
  await expect(updatedRow.getByText('inactive')).toBeVisible()
})

test('admin can create and edit a client', async ({ page }) => {
  const stamp = Date.now()
  const clientName = `Client ${stamp}`
  const updatedClientName = `Client ${stamp} Updated`

  await loginAsAdmin(page)
  await page.goto('/admin/clients')
  await page.waitForTimeout(500)

  await page.getByRole('button', { name: 'New client' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Client name').fill(clientName)
  await page.getByLabel('ERP code').fill(`CL${stamp}`)
  await page.getByRole('button', { name: 'Create client' }).click()

  await expect(page.getByText(clientName)).toBeVisible()

  const row = page.locator('.touch-row').filter({ hasText: clientName }).first()
  await row.getByRole('button', { name: 'Edit' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Client name').fill(updatedClientName)
  await page.getByRole('button', { name: 'Save client' }).click()

  await expect(page.getByText(updatedClientName)).toBeVisible()
})

test('admin can create, edit, and deactivate a farm', async ({ page }) => {
  const stamp = Date.now()
  const farmName = `Farm ${stamp}`
  const updatedFarmName = `Farm ${stamp} Updated`

  await loginAsAdmin(page)
  await page.goto('/admin/farms')
  await page.waitForTimeout(500)

  await page.getByRole('button', { name: 'New farm' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Farm name').fill(farmName)
  await page.getByLabel('Address').fill(`Address ${stamp}`)
  await page.getByLabel('Contact name').fill('Ops Contact')
  await page.getByLabel('Contact phone').fill('5551234')
  await page.getByRole('button', { name: 'Create farm' }).click()

  await expect(page.getByText(farmName)).toBeVisible()

  const row = page.locator('.touch-row').filter({ hasText: farmName }).first()
  await row.getByRole('button', { name: 'Edit' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Farm name').fill(updatedFarmName)
  await page.getByRole('button', { name: 'Save farm' }).click()

  await expect(page.getByText(updatedFarmName)).toBeVisible()

  const updatedRow = page.locator('.touch-row').filter({ hasText: updatedFarmName }).first()
  await updatedRow.getByRole('button', { name: 'Deactivate' }).click()
  await expect(updatedRow.getByText('inactive')).toBeVisible()
})

test('admin can create and edit a user', async ({ page }) => {
  const stamp = Date.now()
  const email = `user${stamp}@acme.test`
  const updatedName = `Ops User ${stamp} Updated`

  await loginAsAdmin(page)
  await page.goto('/admin/users')
  await page.waitForTimeout(500)

  await page.getByRole('button', { name: 'New user' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Full name').fill(`Ops User ${stamp}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('prototype1')
  await page.getByRole('button', { name: 'Create user' }).click()

  await expect(page.getByText(email)).toBeVisible()

  const row = page.locator('.touch-row').filter({ hasText: email }).first()
  await row.getByRole('button', { name: 'Edit' }).click()
  await page.waitForTimeout(300)
  await page.getByLabel('Full name').fill(updatedName)
  await page.getByRole('button', { name: 'Save user' }).click()

  await expect(page.getByText(updatedName)).toBeVisible()
})
