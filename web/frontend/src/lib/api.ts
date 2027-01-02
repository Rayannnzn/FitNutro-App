import { getToken } from '@clerk/react'

const API_URL = import.meta.env.VITE_API_URL ?? ''

/** The API answered with an error. `status` lets a page tell a rejected input (400) from a failure. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, body: string) {
    super(`API ${status}: ${body}`)
    this.status = status
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  // Null when signed out; the backend then answers 401 for protected routes.
  const token = await getToken()
  const res = await fetch(`${API_URL}/api${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init?.headers,
    },
  })
  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.json() as Promise<T>
}
