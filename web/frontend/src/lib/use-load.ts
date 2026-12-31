import { useEffect, useState } from 'react'

type Result<T> = { attempt: number; data?: T; failed?: boolean }

/** Loads data when a page opens. `load` must be a stable function, not one created on each render. */
export function useLoad<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    let active = true
    load().then(
      (data) => {
        if (active) setResult({ attempt, data })
      },
      () => {
        if (active) setResult({ attempt, failed: true })
      },
    )
    return () => {
      active = false
    }
  }, [load, attempt])

  const current = result?.attempt === attempt ? result : null

  return {
    loading: current === null,
    data: current?.data,
    failed: current?.failed ?? false,
    retry: () => setAttempt((previous) => previous + 1),
  }
}
