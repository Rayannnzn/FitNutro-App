import { expect, test } from '@playwright/test'
import { sessionToken, useClerk } from '../support/clerk'

test('a signed-in user sees their account on the dashboard', async ({ page, baseURL }) => {
  await useClerk(page, { id: 'web_a', token: sessionToken('web_a', { azp: baseURL }) })
  await page.goto('/dashboard')
  await expect(page.getByText('Signed in as Test. Role: USER')).toBeVisible()
})

test('a browser token without azp is refused', async ({ page }) => {
  await useClerk(page, { id: 'web_b', token: sessionToken('web_b') })
  await page.goto('/dashboard')
  await expect(page.getByRole('alert')).toContainText('API 401')
})

test('a token issued to another site is refused', async ({ page }) => {
  await useClerk(page, { id: 'web_c', token: sessionToken('web_c', { azp: 'https://evil.example' }) })
  await page.goto('/dashboard')
  await expect(page.getByRole('alert')).toContainText('API 401')
})

test('a signed-out visitor is sent to sign in', async ({ page }) => {
  await useClerk(page, null)
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/sign-in/)
  await expect(page.getByText('Clerk sign-in form')).toBeVisible()
})

test('the home page still opens', async ({ page }) => {
  await useClerk(page, null)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'FitNutro' })).toBeVisible()
})
