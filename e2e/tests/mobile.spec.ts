import { expect, test } from '@playwright/test'
import { sessionToken, useClerk } from '../support/clerk'

test('a new user completes onboarding, and it is still complete after a reload', async ({ page, baseURL }) => {
  await useClerk(page, { id: 'app_a', token: sessionToken('app_a', { azp: baseURL }) })
  await page.goto('/')

  await page.getByText('GET STARTED').click()
  await page.getByText('Build Muscle').click()
  await page.getByText('CONTINUE').click()
  await page.getByText('Beginner').click()
  await page.getByText('REVIEW SETUP').click()

  const saved = page.waitForResponse((r) => r.url().endsWith('/api/onboarding') && r.request().method() === 'PUT')
  await page.getByText('COMPLETE SETUP').click()
  expect((await saved).status()).toBe(200)
  await expect(page.getByText('COMPLETE SETUP')).toBeHidden()

  const checked = page.waitForResponse((r) => r.url().endsWith('/api/onboarding') && r.request().method() === 'GET')
  await page.reload()
  expect(await (await checked).json()).toMatchObject({ completed: true, goals: ['BUILD_MUSCLE'] })
  await expect(page.getByText('GET STARTED')).toBeHidden()
})

test('a browser token without azp is refused, and the app shows the error screen', async ({ page }) => {
  await useClerk(page, { id: 'app_b', token: sessionToken('app_b') })
  await page.goto('/')
  await expect(page.getByText('CONNECTION FAILED')).toBeVisible()
  await expect(page.getByText('Authentication failed. Please sign in again.')).toBeVisible()
})
