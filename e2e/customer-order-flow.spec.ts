import { expect, test } from '@playwright/test'
import { loginAsCustomer } from './helpers'

test('customer can complete checkout after a failed payment attempt', async ({ page }) => {
  await loginAsCustomer(page)

  await page.goto('/checkout')
  await page.waitForTimeout(500)
  await page.locator('input[type="date"]').fill('2026-04-02')
  await page.locator('input[type="time"]').fill('14:00')
  await page.waitForTimeout(200)
  await page.getByRole('button', { name: 'Continue to payment' }).click()

  await expect(page).toHaveURL(/\/payments\/mock\//)
  await page.getByRole('button', { name: 'Simulate payment failure' }).click()

  await expect(page).toHaveURL(/\/orders\//)
  await expect(page.getByText('Payment failed')).toBeVisible()

  await page.getByRole('link', { name: 'Retry payment' }).first().click()
  await expect(page).toHaveURL(/\/payments\/mock\//)

  await page.getByRole('button', { name: 'Approve payment' }).click()
  await expect(page).toHaveURL(/\/orders\//)
  await expect(page.getByText(/^submitted$/).first()).toBeVisible()
  await expect(page.getByText(/^paid$/).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Retry payment' })).toHaveCount(0)
})
