import { SignIn, SignUp } from '@clerk/react'
import type { ReactNode } from 'react'

function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="grid min-h-dvh place-items-center bg-ink px-4 py-10">{children}</main>
}

// Sign-in also covers "forgot password".
export function SignInPage() {
  return (
    <AuthLayout>
      <SignIn routing="path" path="/sign-in" />
    </AuthLayout>
  )
}

export function SignUpPage() {
  return (
    <AuthLayout>
      <SignUp routing="path" path="/sign-up" />
    </AuthLayout>
  )
}
