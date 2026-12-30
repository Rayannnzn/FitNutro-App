import { sign } from 'node:crypto'
import type { Page } from '@playwright/test'

const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

/** A session token shaped and signed like Clerk's. Pass azp for a browser; native apps get none. */
export function sessionToken(userId: string, claims: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000)
  const body = `${b64({ alg: 'RS256', typ: 'JWT', kid: 'ins_e2e', cat: 'cl_B7d4PD111AAA' })}.${b64({
    iss: 'https://e2e.clerk.accounts.dev',
    sub: userId,
    sid: `sess_${userId}`,
    iat: now - 5,
    nbf: now - 5,
    exp: now + 600,
    ...claims,
  })}`
  return `${body}.${sign('RSA-SHA256', Buffer.from(body), process.env.E2E_PRIVATE_KEY!).toString('base64url')}`
}

/** Stands in for Clerk's hosted browser script. The app, its Clerk SDK and the backend stay real. */
export async function useClerk(page: Page, user: { id: string; token: string } | null) {
  await page.route('https://e2e.clerk.accounts.dev/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: '' }),
  )
  await page.addInitScript((signedIn) => {
    const session = signedIn && {
      id: `sess_${signedIn.id}`,
      status: 'active',
      user: { id: signedIn.id },
      lastActiveToken: { jwt: { claims: { sub: signedIn.id, sid: `sess_${signedIn.id}` } } },
      getToken: async () => signedIn.token,
    }
    const listeners = new Set<(r: unknown) => void>()
    const emit = () => {
      clerk.__internal_lastEmittedResources = { client: clerk.client, session: clerk.session, user: clerk.user, organization: null }
      listeners.forEach((l) => l(clerk.__internal_lastEmittedResources))
    }
    const clerk = {
      loaded: false,
      status: 'loading',
      session,
      user: session ? session.user : null,
      organization: null,
      client: { sessions: session ? [session] : [], signIn: {}, signUp: {} },
      // The SDK's hooks read this snapshot, so it must keep its identity until something changes.
      __internal_lastEmittedResources: undefined as unknown,
      load: async () => {
        clerk.loaded = true
        clerk.status = 'ready'
        emit()
      },
      addListener: (listener: (r: unknown) => void) => {
        listeners.add(listener)
        if (clerk.__internal_lastEmittedResources) listener(clerk.__internal_lastEmittedResources)
        return () => listeners.delete(listener)
      },
      // The SDK subscribes once loaded and waits to be told the current status.
      on: (event: string, handler: (status: string) => void, options?: { notify?: boolean }) => {
        if (event === 'status' && options?.notify) handler(clerk.status)
      },
      off: () => {},
      signOut: async () => {
        clerk.session = null
        clerk.user = null
        emit()
      },
      mountUserButton: () => {},
      unmountUserButton: () => {},
      mountSignIn: (node: HTMLElement) => void (node.textContent = 'Clerk sign-in form'),
      unmountSignIn: () => {},
      __internal_updateProps: () => {},
    }
    Object.assign(window, { Clerk: clerk, __internal_ClerkUICtor: class {} })
  }, user)
}
