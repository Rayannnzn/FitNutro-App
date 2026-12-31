import { UserButton } from '@clerk/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

type Me = {
  id: string
  email: string
  firstName: string | null
  role: 'USER' | 'TRAINER' | 'ADMIN'
}

// Placeholder: proves sign-in, the API and the database work together. The real dashboard replaces it.
export default function Dashboard() {
  const [me, setMe] = useState<Me>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    api<Me>('/users/me').then(setMe, (e: Error) => setError(e.message))
  }, [])

  return (
    <main className="min-h-dvh bg-ink px-6 py-8 text-paper">
      <header className="mx-auto flex max-w-3xl items-center justify-between">
        <h1 className="font-display text-3xl font-semibold uppercase tracking-wide">Dashboard</h1>
        <UserButton />
      </header>
      <div className="mx-auto mt-8 max-w-3xl">
        {error ? (
          <p role="alert" className="text-mist">
            Could not load your account. {error}
          </p>
        ) : me ? (
          <p className="text-mist">
            Signed in as <span className="text-paper">{me.firstName ?? me.email}</span>. Role:{' '}
            <span className="text-lime">{me.role}</span>
          </p>
        ) : (
          <p className="text-fog">Loading your account…</p>
        )}
        <Link
          to="/gymiq/goal"
          className="mt-8 inline-flex min-h-11 items-center rounded-full bg-lime px-6 text-[15px] font-semibold text-ink transition-colors duration-200 hover:bg-paper"
        >
          Open GymIQ
        </Link>
      </div>
    </main>
  )
}
