
import { useAuth } from '@clerk/expo';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { getOnboarding } from '@/lib/api';

type Phase =
  | 'checking'
  | 'incomplete'
  | 'complete'
  | 'error';

type OnboardingResult = {
  sessionId: string;
  phase: Phase;
  error: string;
};

type OnboardingContextType = {
  phase: Phase;
  error: string;
  retry: () => void;
  markCompleted: () => void;
};

const OnboardingContext =
  createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    isLoaded,
    isSignedIn,
    sessionId,
    getToken,
  } = useAuth();

  const [result, setResult] =
    useState<OnboardingResult | null>(null);

  const [attempt, setAttempt] = useState(0);

  const currentResult =
    isLoaded &&
    isSignedIn &&
    result?.sessionId === sessionId
      ? result
      : null;

  const phase = currentResult?.phase ?? 'checking';
  const error = currentResult?.error ?? '';

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !sessionId) {
      return;
    }

    let active = true;

    async function checkOnboarding() {
      try {
        const status = await getOnboarding(getToken);

        if (!active) return;

        setResult({
          sessionId: sessionId!,
          phase: status.completed
            ? 'complete'
            : 'incomplete',
          error: '',
        });

      } catch (err) {
        if (!active) return;

        setResult({
          sessionId: sessionId!,
          phase: 'error',
          error:
            err instanceof Error
              ? err.message
              : 'Unable to check your account setup.',
        });
      }
    }

    void checkOnboarding();

    return () => {
      active = false;
    };

  }, [
    isLoaded,
    isSignedIn,
    sessionId,
    getToken,
    attempt,
  ]);

  function retry() {
    setResult(null);
    setAttempt((previous) => previous + 1);
  }

  function markCompleted() {
    if (!isSignedIn || !sessionId) return;

    setResult({
      sessionId,
      phase: 'complete',
      error: '',
    });
  }

  return (
    <OnboardingContext.Provider
      value={{
        phase,
        error,
        retry,
        markCompleted,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error(
      'useOnboarding must be used inside OnboardingProvider.'
    );
  }

  return context;
}
