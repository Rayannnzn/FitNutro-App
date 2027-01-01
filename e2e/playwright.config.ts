import { generateKeyPairSync } from 'node:crypto'
import { defineConfig, devices } from '@playwright/test'

// One throwaway signing key per run. Playwright workers inherit it through process.env.
if (!process.env.E2E_PRIVATE_KEY) {
  const pair = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  })
  process.env.E2E_PRIVATE_KEY = pair.privateKey
  process.env.E2E_PUBLIC_KEY = pair.publicKey
}

const WEB = 'http://localhost:3100'
const EXPO = 'http://localhost:8081' // the only Expo web origin the backend allows
const API = 'http://localhost:4100'
const PUBLISHABLE_KEY = `pk_test_${Buffer.from('e2e.clerk.accounts.dev$').toString('base64')}`

const backend = (port: number, extra: Record<string, string>) => ({
  command: 'node support/backend.cjs',
  url: `http://localhost:${port}/api/health`,
  reuseExistingServer: false,
  env: {
    PORT: String(port),
    CLIENT_URL: WEB,
    EXPO_WEB_ORIGIN: EXPO,
    CLERK_PUBLISHABLE_KEY: PUBLISHABLE_KEY,
    CLERK_SECRET_KEY: 'sk_test_fake',
    CLERK_JWT_KEY: process.env.E2E_PUBLIC_KEY!,
    CLERK_TELEMETRY_DISABLED: '1',
    ...extra,
  },
})

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  // Playwright's own Chromium by default; E2E_CHANNEL=chrome uses the installed Chrome.
  use: { channel: process.env.E2E_CHANNEL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'api', testMatch: 'api.spec.ts' },
    { name: 'web-desktop', testMatch: ['web.spec.ts', 'gymiq.spec.ts'], use: { ...devices['Desktop Chrome'], baseURL: WEB } },
    { name: 'web-phone', testMatch: ['web.spec.ts', 'gymiq.spec.ts'], use: { ...devices['Pixel 7'], baseURL: WEB } },
    { name: 'mobile-app', testMatch: ['mobile.spec.ts', 'mobile-gymiq.spec.ts'], use: { ...devices['Pixel 7'], baseURL: EXPO } },
  ],
  webServer: [
    backend(4100, { NODE_ENV: 'development', ALLOW_NATIVE_EXPO_DEV: 'true' }),
    backend(4101, { NODE_ENV: 'production', ALLOW_NATIVE_EXPO_DEV: 'true' }),
    backend(4102, { NODE_ENV: 'development', ALLOW_NATIVE_EXPO_DEV: 'false' }),
    {
      command: 'npx vite --port 3100 --strictPort',
      cwd: '../web/frontend',
      url: WEB,
      reuseExistingServer: false,
      env: { VITE_API_URL: '', VITE_CLERK_PUBLISHABLE_KEY: PUBLISHABLE_KEY, API_PROXY_TARGET: API },
    },
    {
      command: 'npx expo start --web --port 8081',
      cwd: '../mOBILE',
      url: EXPO,
      timeout: 240_000,
      reuseExistingServer: false,
      env: {
        CI: '1',
        BROWSER: 'none',
        EXPO_NO_TELEMETRY: '1',
        EXPO_OFFLINE: '1',
        EXPO_PUBLIC_API_URL: API,
        EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: PUBLISHABLE_KEY,
      },
    },
  ],
})
