import { UserButton } from '@clerk/react'
import { Link, NavLink, Outlet } from 'react-router-dom'

// Only pages that exist. Add the other modules here as they are built.
const LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/gymiq/goal', 'Fitness goal'],
  ['/gymiq/questions', 'Fitness questions'],
  ['/gymiq/suggestions', 'Exercise suggestions'],
] as const

/** Sidebar and top bar of the signed-in web designs (WEB03, WEB05). */
export function GymIQLayout() {
  return (
    <div className="min-h-dvh bg-ink text-paper lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line bg-surface px-4 py-4 lg:border-b-0 lg:border-r lg:py-7">
        <Link to="/" className="inline-flex min-h-11 items-center gap-3 px-2">
          <span className="size-7 rounded-[7px] bg-lime" aria-hidden="true" />
          <span className="font-display text-xl font-semibold uppercase tracking-[0.12em]">FitNutro</span>
        </Link>
        <nav aria-label="GymIQ" className="mt-3 flex gap-1 overflow-x-auto p-1 lg:mt-8 lg:flex-col">
          {LINKS.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-11 shrink-0 items-center rounded-xl px-4 text-[15px] transition-colors duration-200 ${
                  isActive ? 'bg-surface-2 font-semibold text-lime' : 'text-mist hover:text-paper'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-line px-5 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fog">GymIQ</p>
          <UserButton />
        </header>
        <main className="mx-auto max-w-5xl px-5 py-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
