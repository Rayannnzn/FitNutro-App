import { expect, test, type Page } from '@playwright/test'
import { sessionToken, useClerk } from '../support/clerk'

async function signIn(page: Page, baseURL: string | undefined, name: string) {
  const id = `${name}_${test.info().project.name}`
  await useClerk(page, { id, token: sessionToken(id, { azp: baseURL }) })
}

const saved = (page: Page) =>
  page.waitForResponse((r) => r.url().endsWith('/api/goals') && r.request().method() === 'PUT')

test('SCRUM-103: a chosen goal is saved, reloads, and can be changed', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'goal_a')
  await page.goto('/dashboard')
  await page.getByRole('link', { name: 'Open GymIQ' }).click()

  for (const [label, value] of [['Lose Weight', 'LOSE_WEIGHT'], ['Improve Strength', 'BUILD_STRENGTH']]) {
    await page.goto('/gymiq/goal')
    await page.getByRole('radio', { name: label }).check({ force: true })
    const response = saved(page)
    await page.getByRole('button', { name: 'Continue' }).click()
    expect((await response).status()).toBe(200)
    expect(await (await response).json()).toEqual({ goal: value })
    await expect(page).toHaveURL(/\/gymiq\/questions/)

    await page.goto('/gymiq/goal')
    await expect(page.getByRole('radio', { name: label })).toBeChecked()
  }
})

test('SCRUM-103: continuing without a goal shows an error and saves nothing', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'goal_b')
  let requests = 0
  page.on('request', (r) => { if (r.url().endsWith('/api/goals')) requests++ })
  await page.goto('/gymiq/goal')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Choose one goal to continue.')).toBeVisible()
  expect(requests).toBe(0)
})

test('SCRUM-103: one user never sees the goal of another', async ({ page, baseURL }) => {
  const headers = (id: string) => ({ authorization: `Bearer ${sessionToken(id, { azp: baseURL })}`, origin: baseURL! })
  const [one, two] = ['goal_c1', 'goal_c2'].map((name) => `${name}_${test.info().project.name}`)
  expect((await page.request.put('/api/goals', { headers: headers(one), data: { goal: 'BUILD_MUSCLE', userId: two } })).status()).toBe(200)
  expect((await (await page.request.get('/api/onboarding', { headers: headers(one) })).json()).goals).toEqual(['BUILD_MUSCLE'])
  expect((await (await page.request.get('/api/onboarding', { headers: headers(two) })).json()).goals).toEqual([])
})

test('SCRUM-109: without a goal and answers, the suggestions page says that nothing matches', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'suggest_a')
  const response = page.waitForResponse((r) => r.url().endsWith('/api/exercises/suggestions'))
  await page.goto('/gymiq/suggestions')
  expect((await response).status()).toBe(200)
  await expect(page.getByText('No matching exercises')).toBeVisible()
})

test('SCRUM-106, SCRUM-109: saved answers survive a refresh and decide which exercises are shown', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'answers_a')
  await page.goto('/gymiq/goal')
  await page.getByRole('radio', { name: 'Lose Weight' }).check({ force: true })
  await page.getByRole('button', { name: 'Continue' }).click()

  const chips = [['radio', 'Beginner'], ['checkbox', 'Bodyweight'], ['radio', '3 days'], ['radio', '45 min']] as const
  for (const [role, name] of chips) await page.getByRole(role, { name }).check({ force: true })
  await page.getByRole('button', { name: 'See my exercises' }).click()

  await expect(page).toHaveURL(/\/gymiq\/suggestions/)
  await expect(page.getByRole('checkbox')).toHaveCount(3)
  for (const name of ['Bodyweight squat', 'Reverse lunge', 'Marching in place']) {
    await expect(page.getByRole('checkbox', { name })).toBeVisible()
  }

  await page.goto('/gymiq/questions')
  await page.reload()
  for (const [role, name] of chips) await expect(page.getByRole(role, { name })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Dumbbells' })).not.toBeChecked()
})

test('SCRUM-110: exercises from the API are shown and can be selected', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'suggest_b')
  await page.route('**/api/exercises/suggestions', (route) =>
    route.fulfill({
      json: [{
        id: '1', name: 'Goblet squat', primaryMuscle: 'Quads', difficulty: 'INTERMEDIATE', equipment: ['DUMBBELLS'],
        instructions: ['Hold one dumbbell at your chest.'], reason: 'Fits your goal, experience and equipment.',
      }],
    }),
  )
  await page.goto('/gymiq/suggestions')
  await expect(page.getByText('Quads · Dumbbells · Intermediate')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Goblet squat' }).check({ force: true })
  await page.getByRole('button', { name: 'Confirm 1 exercise' }).click()
  await expect(page.getByRole('status')).toContainText('1 exercise selected')
})
