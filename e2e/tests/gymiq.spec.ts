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

test('SCRUM-324: suggestions open the step the user missed, then the exercises', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'suggest_a')
  await page.goto('/gymiq/suggestions')
  await expect(page).toHaveURL(/\/gymiq\/goal/)
  await chooseGoal(page, 'Build Muscle')

  await page.goto('/gymiq/suggestions')
  await expect(page).toHaveURL(/\/gymiq\/questions/)
  await answerAll(page)
  await page.getByRole('button', { name: 'See my exercises' }).click()
  await expect(page.getByRole('checkbox', { name: 'Incline push-up' })).toBeVisible()
  await expect(page).toHaveURL(/\/gymiq\/suggestions/)
})

test('SCRUM-324: with a goal and answers, an empty list still says that nothing matches', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'suggest_c')
  await page.route('**/api/exercises/suggestions', (route) => route.fulfill({ json: [] }))
  await page.goto('/gymiq/goal')
  await chooseGoal(page, 'Build Muscle')
  await answerAll(page)
  await page.getByRole('button', { name: 'See my exercises' }).click()
  await expect(page.getByText('No matching exercises')).toBeVisible()
})

test('SCRUM-325: with only Dumbbells, bodyweight exercises are suggested and band exercises are not', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'suggest_d')
  await page.goto('/gymiq/goal')
  await chooseGoal(page, 'Build Muscle')
  await answerAll(page, 'Dumbbells')
  await page.getByRole('button', { name: 'See my exercises' }).click()
  await expect(page.getByRole('checkbox', { name: 'Dumbbell row' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Incline push-up' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Band' })).toHaveCount(0)
})

test('SCRUM-326: all six goals are offered, and flexibility can be saved and followed', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'goal_d')
  await page.goto('/gymiq/goal')
  await expect(page.getByRole('radio')).toHaveCount(6)
  await expect(page.getByRole('radio', { name: 'Improve Endurance' })).toBeAttached()
  await chooseGoal(page, 'Improve Flexibility')
  await answerAll(page)
  await page.getByRole('button', { name: 'See my exercises' }).click()
  await expect(page.getByRole('checkbox', { name: 'Standing hamstring stretch' })).toBeVisible()
  await page.goto('/gymiq/goal')
  await expect(page.getByRole('radio', { name: 'Improve Flexibility' })).toBeChecked()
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

async function chooseGoal(page: Page, label: string) {
  await page.getByRole('radio', { name: label }).check({ force: true })
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/\/gymiq\/questions/)
}

async function answerAll(page: Page, equipment = 'Bodyweight') {
  for (const [role, name] of [['radio', 'Beginner'], ['checkbox', equipment], ['radio', '3 days'], ['radio', '45 min']] as const) {
    await page.getByRole(role, { name }).check({ force: true })
  }
}

test('SCRUM-107: unanswered questions are named and nothing is sent', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'integrate_a')
  let saves = 0
  page.on('request', (r) => { if (r.url().endsWith('/api/fitness-assessment') && r.method() === 'PUT') saves++ })
  await page.goto('/gymiq/questions')
  await page.getByRole('radio', { name: 'Beginner' }).check({ force: true })
  await page.getByRole('button', { name: 'See my exercises' }).click()
  await expect(page.getByText('Answer every question to continue.')).toBeVisible()
  await expect(page.getByText('Choose at least one option.')).toBeVisible()
  await expect(page.getByText('Choose your experience.')).toBeHidden()
  expect(saves).toBe(0)
})

for (const [status, message] of [
  [400, 'Some answers were not accepted. Check them and save again.'],
  [500, 'Your answers could not be saved. Please try again.'],
] as const) {
  test(`SCRUM-107: a ${status} while saving is explained, the answers stay, and saving again works`, async ({ page, baseURL }) => {
    await signIn(page, baseURL, `integrate_${status}`)
    await page.goto('/gymiq/goal')
    await chooseGoal(page, 'Build Muscle')
    await answerAll(page)
    await page.route('**/api/fitness-assessment', (route) => route.fulfill({ status, json: { error: 'no' } }), { times: 1 })
    await page.getByRole('button', { name: 'See my exercises' }).click()
    await expect(page.getByRole('alert')).toHaveText(message)
    await expect(page.getByRole('radio', { name: '45 min' })).toBeChecked()
    await page.getByRole('button', { name: 'See my exercises' }).click()
    await expect(page).toHaveURL(/\/gymiq\/suggestions/)
  })
}

test('SCRUM-107: loading is shown, and a failed load can be retried', async ({ page, baseURL }) => {
  await signIn(page, baseURL, 'integrate_b')
  let down = true
  await page.route('**/api/fitness-assessment', async (route) => {
    if (!down) return route.continue()
    await new Promise((done) => setTimeout(done, 500))
    await route.fulfill({ status: 500, json: {} })
  })
  await page.goto('/gymiq/questions')
  await expect(page.getByText('Loading your answers…')).toBeVisible()
  await expect(page.getByText('Could not load your answers')).toBeVisible()
  down = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('radio', { name: 'Beginner' })).toBeAttached()
})

test('BUG-005: onboarding after a goal was saved on the web leaves only the new goal', async ({ page, baseURL }) => {
  const id = `goal_e_${test.info().project.name}`
  const headers = { authorization: `Bearer ${sessionToken(id, { azp: baseURL })}`, origin: baseURL! }
  expect((await page.request.put('/api/goals', { headers, data: { goal: 'BUILD_MUSCLE' } })).status()).toBe(200)
  const res = await page.request.put('/api/onboarding', { headers, data: { goal: 'LOSE_WEIGHT', experienceLevel: 'BEGINNER' } })
  expect((await res.json()).goals).toEqual(['LOSE_WEIGHT'])
  await signIn(page, baseURL, 'goal_e')
  await page.goto('/gymiq/goal')
  await expect(page.getByRole('radio', { name: 'Lose Weight' })).toBeChecked()
})
