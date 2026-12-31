import type { ReactNode } from 'react'
import { usesSampleData } from '../../lib/gymiq'

const errorText = 'text-[15px] text-[#ff7777]'

type PageProps = { title: string; description: string; step?: 1 | 2; children: ReactNode }

export function Page({ title, description, step, children }: PageProps) {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold uppercase tracking-wide lg:text-5xl">{title}</h1>
      <p className="mt-2 text-mist">{description}</p>
      {usesSampleData && <p className="mt-2 text-sm text-fog">Sample data. Nothing is saved to your account.</p>}
      <section className="mt-8 rounded-3xl border border-line bg-surface p-5 sm:p-8">
        {step && (
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime">Step {step} of 2</p>
            <div className="mt-3 grid grid-cols-2 gap-2" aria-hidden="true">
              <span className="h-1 rounded-full bg-lime" />
              <span className={`h-1 rounded-full ${step === 2 ? 'bg-lime' : 'bg-surface-2'}`} />
            </div>
          </div>
        )}
        {children}
      </section>
    </>
  )
}

export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="py-12 text-center text-mist">
      {label}
    </p>
  )
}

type MessageProps = { title: string; message: string; action: ReactNode; alert?: boolean }

export function Message({ title, message, action, alert }: MessageProps) {
  return (
    <div role={alert ? 'alert' : 'status'} className="py-6">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <p className="mt-2 mb-5 max-w-prose text-mist">{message}</p>
      {action}
    </div>
  )
}

export const secondaryButton =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-line px-6 text-[15px] font-semibold text-paper transition-colors duration-200 hover:border-lime hover:text-lime'

/** Submit button with the form's error beside it. */
export function FormFooter({ label, busy, error }: { label: string; busy?: boolean; error?: string }) {
  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
      {error && (
        <p role="alert" className={errorText}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-lime px-8 text-[15px] font-semibold text-ink transition-colors duration-200 hover:bg-paper disabled:cursor-default disabled:opacity-60"
      >
        {busy ? 'Saving…' : label}
      </button>
    </div>
  )
}

type CardProps = {
  type: 'radio' | 'checkbox'
  name: string
  title: string
  description: string
  checked: boolean
  onChange: () => void
}

export function SelectionCard({ type, name, title, description, checked, onChange }: CardProps) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-4 rounded-2xl border bg-ink p-5 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-lime ${
        checked ? 'border-lime' : 'border-line hover:border-fog'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-1 block text-sm text-mist">{description}</span>
      </span>
      <span aria-hidden="true" className={`text-xl ${checked ? 'text-lime' : 'text-fog'}`}>
        {checked ? '✓' : '+'}
      </span>
    </label>
  )
}

type ChipProps<T> = {
  name: string
  label: string
  options: { value: T; label: string }[]
  selected: T[]
  multiple?: boolean
  error?: string
  onToggle: (value: T) => void
}

export function ChipQuestion<T extends string | number>({ name, label, options, selected, multiple, error, onToggle }: ChipProps<T>) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="font-display text-2xl font-semibold">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = selected.includes(option.value)
          return (
            <label
              key={option.value}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-5 text-[15px] transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-lime ${
                checked ? 'border-lime bg-lime text-ink' : 'border-line bg-ink text-mist hover:border-fog'
              }`}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={name}
                checked={checked}
                onChange={() => onToggle(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${name}-error`} className={`mt-2 ${errorText}`}>
          {error}
        </p>
      )}
    </fieldset>
  )
}
