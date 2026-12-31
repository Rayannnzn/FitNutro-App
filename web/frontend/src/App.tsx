import { useAuth } from '@clerk/react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { SignInPage, SignUpPage } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import { GymIQLayout } from './components/gymiq/GymIQLayout'
import Goal from './pages/gymiq/Goal'
import Questions from './pages/gymiq/Questions'
import Suggestions from './pages/gymiq/Suggestions'

/** Signed-out visitors are sent to sign in. Nest every signed-in page under this route. */
function Protected() {
  const { isLoaded, isSignedIn } = useAuth()
  if (!isLoaded) return null
  return isSignedIn ? <Outlet /> : <Navigate to="/sign-in" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* The wildcard lets Clerk run its own steps (email code, password reset) under the same path. */}
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />
        <Route element={<Protected />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/gymiq" element={<GymIQLayout />}>
            <Route index element={<Navigate to="goal" replace />} />
            <Route path="goal" element={<Goal />} />
            <Route path="questions" element={<Questions />} />
            <Route path="suggestions" element={<Suggestions />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
