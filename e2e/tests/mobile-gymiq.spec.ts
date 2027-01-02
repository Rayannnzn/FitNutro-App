import { expect, test, type Page } from '@playwright/test'
import { sessionToken, useClerk } from '../support/clerk'

// The app always starts on Home after checking the account, so the screen is reached as a user would.
const openQuestions = (page: Page) => openFromTrain(page, /^Fitness questions/)

const openFromTrain = async (page: Page, link: RegExp) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Train, GymIQ' }).click({ timeout: 40_000 })
  await page.getByRole('link', { name: link }).click()
}

// Expo builds each screen on its first visit, which is slow.
test.setTimeout(120_000)

async function open(page: Page, baseURL: string | undefined, id: string) {
  await useClerk(page, { id, token: sessionToken(id, { azp: baseURL }) })
  // The app sends users who have not finished onboarding there first.
  const res = await page.request.put('http://localhost:4100/api/onboarding', {
    headers: { authorization: `Bearer ${sessionToken(id)}` },
    data: { goal: 'LOSE_WEIGHT', experienceLevel: 'BEGINNER' },
  })
  expect(res.status()).toBe(200)
  await openQuestions(page)
}

async function answerRest(page: Page) {
  // The level is filled in from onboarding.
  await expect(page.getByRole('radio', { name: 'Beginner' })).toBeChecked()
  await page.getByRole('checkbox', { name: 'Bodyweight' }).click()
  await page.getByRole('radio', { name: '3 days' }).click()
  await page.getByRole('radio', { name: '45 min' }).click()
}
const save = (page: Page) => page.getByRole('button', { name: 'See my exercises' }).click()

test('SCRUM-107: mobile answers are saved, decide the suggestions and survive a reload', async ({ page, baseURL }) => {
  await open(page, baseURL, 'mobile_a')
  await answerRest(page)
  await save(page)
  await expect(page.getByRole('checkbox')).toHaveCount(3)
  await expect(page.getByRole('checkbox', { name: 'Bodyweight squat' })).toBeVisible()

  await openQuestions(page)
  await expect(page.getByRole('radio', { name: '45 min' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Bodyweight' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Dumbbells' })).not.toBeChecked()
})

test('SCRUM-107: mobile names the unanswered questions', async ({ page, baseURL }) => {
  await open(page, baseURL, 'mobile_b')
  await save(page)
  await expect(page.getByText('Answer every question to continue.')).toBeVisible()
  await expect(page.getByText('Choose at least one option.')).toBeVisible()
})

for (const [name, answer, message] of [
  ['rejected answers', 400, 'Some answers were not accepted. Check them and save again.'],
  ['a server error', 500, 'Unable to complete the request. Please try again.'],
  ['an unreachable server', null, 'Cannot reach the server. Check your connection and try again.'],
] as const) {
  test(`SCRUM-107: mobile explains ${name}, and saving again works`, async ({ page, baseURL }) => {
    await open(page, baseURL, `mobile_${answer}`)
    await answerRest(page)
    let failing = true
    await page.route('**/api/fitness-assessment', (route) => {
      if (!failing || route.request().method() !== 'PUT') return route.continue()
      if (answer === null) return route.abort()
      return route.fulfill({ status: answer, json: { error: 'no' }, headers: { 'access-control-allow-origin': baseURL!, 'access-control-allow-credentials': 'true' } })
    })
    await save(page)
    await expect(page.getByText(message)).toBeVisible()
    failing = false
    await save(page)
    await expect(page.getByRole('checkbox', { name: 'Bodyweight squat' })).toBeVisible()
  })
}

test('SCRUM-324, SCRUM-325: mobile suggestions open the unanswered questions, then include bodyweight exercises', async ({ page, baseURL }) => {
  await open(page, baseURL, 'mobile_c')
  await openFromTrain(page, /^Exercise suggestions/)
  await expect(page.getByRole('radio', { name: '3 days' })).toBeVisible()
  await page.getByRole('checkbox', { name: 'Dumbbells' }).click()
  await page.getByRole('radio', { name: '3 days' }).click()
  await page.getByRole('radio', { name: '45 min' }).click()
  await save(page)
  await expect(page.getByRole('checkbox', { name: 'Dumbbell squat to press' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Bodyweight squat' })).toBeVisible()
})

test('SCRUM-324: mobile suggestions open goal selection when no goal is saved', async ({ page, baseURL }) => {
  await open(page, baseURL, 'mobile_d')
  // Onboarding always saves a goal, so an account without one is simulated.
  await page.route('**/api/onboarding', async (route) => {
    const response = await route.fetch()
    await route.fulfill({ response, json: { ...(await response.json()), goals: [] } })
  })
  await openFromTrain(page, /^Exercise suggestions/)
  await expect(page.getByText('WHAT MOVES YOU?')).toBeVisible()
})

test('SCRUM-326: mobile offers all six goals', async ({ page, baseURL }) => {
  await open(page, baseURL, 'mobile_e')
  await openFromTrain(page, /^Fitness goal/)
  await expect(page.getByRole('radio')).toHaveCount(6)
  await page.getByRole('radio', { name: 'Improve Flexibility' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('radio', { name: '3 days' })).toBeVisible()
  await openFromTrain(page, /^Fitness goal/)
  await expect(page.getByRole('radio', { name: 'Improve Flexibility' })).toBeChecked()
})
