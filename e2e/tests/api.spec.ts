import { expect, test } from '@playwright/test'
import { sessionToken } from '../support/clerk'

// A native Expo client: no Origin header, no cookies, and a token without azp.
const DEV = 'http://localhost:4100'
const PRODUCTION = 'http://localhost:4101'
const FLAG_OFF = 'http://localhost:4102'
const bearer = (token: string) => ({ authorization: `Bearer ${token}` })

test('a native app completes onboarding and reads it back', async ({ request }) => {
  const headers = bearer(sessionToken('native_a'))
  expect(await (await request.get(`${DEV}/api/onboarding`, { headers })).json()).toMatchObject({ completed: false })

  const saved = await request.put(`${DEV}/api/onboarding`, {
    headers,
    data: { goal: 'BUILD_MUSCLE', experienceLevel: 'BEGINNER' },
  })
  expect(saved.status()).toBe(200)

  expect(await (await request.get(`${DEV}/api/onboarding`, { headers })).json()).toMatchObject({
    completed: true,
    experienceLevel: 'BEGINNER',
    goals: ['BUILD_MUSCLE'],
  })
})

test('one native user cannot see another user\'s setup', async ({ request }) => {
  await request.put(`${DEV}/api/onboarding`, {
    headers: bearer(sessionToken('native_b')),
    data: { goal: 'LOSE_WEIGHT', experienceLevel: 'ADVANCED' },
  })
  const other = await request.get(`${DEV}/api/onboarding`, { headers: bearer(sessionToken('native_c')) })
  expect(await other.json()).toMatchObject({ completed: false, goals: [] })
})

for (const [name, url] of [['production, even with the flag on', PRODUCTION], ['development with the flag off', FLAG_OFF]]) {
  test(`native tokens are refused in ${name}`, async ({ request }) => {
    expect((await request.get(`${url}/api/onboarding`, { headers: bearer(sessionToken('native_d')) })).status()).toBe(401)
  })
}

test('native tokens are refused outside /api/onboarding and from a browser', async ({ request }) => {
  const headers = bearer(sessionToken('native_e'))
  expect((await request.get(`${DEV}/api/users/me`, { headers })).status()).toBe(401)
  for (const extra of [{ origin: 'http://localhost:3100' }, { cookie: 'a=b' }]) {
    expect((await request.get(`${DEV}/api/onboarding`, { headers: { ...headers, ...extra } })).status()).toBe(401)
  }
})

test('expired, forged and foreign tokens are refused', async ({ request }) => {
  const [head, , signature] = sessionToken('native_f').split('.')
  const forged = `${head}.${sessionToken('victim').split('.')[1]}.${signature}`
  for (const token of [sessionToken('native_f', { exp: 1000 }), forged, sessionToken('native_f', { azp: 'https://evil.example' }), 'x']) {
    expect((await request.get(`${DEV}/api/onboarding`, { headers: bearer(token) })).status()).toBe(401)
  }
})
