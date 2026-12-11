import { ClerkProvider } from '@clerk/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
      appearance={{
        // Same values as the theme tokens in index.css.
        variables: {
          colorPrimary: '#c8ff3d',
          colorPrimaryForeground: '#0b0b0c',
          colorBackground: '#15161a',
          colorForeground: '#f2f2ee',
          colorMutedForeground: '#d8d9d2',
          colorInput: '#1b1c21',
          colorInputForeground: '#f2f2ee',
          colorNeutral: '#f2f2ee',
          fontFamily: '"Barlow", "Helvetica Neue", Helvetica, Arial, sans-serif',
        },
      }}
    >
      <App />
    </ClerkProvider>
  </StrictMode>,
)
