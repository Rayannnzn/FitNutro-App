import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';

type GetToken = () => Promise<string | null>;
type Result<T> = { attempt: number; data?: T; error?: string };

/** Loads data when a screen opens. `load` must be a stable function, not one created on each render. */
export function useLoad<T>(load: (getToken: GetToken) => Promise<T>) {
  const { getToken } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true;

    load(getToken).then(
      (data) => {
        if (active) setResult({ attempt, data });
      },
      (error: unknown) => {
        if (active) setResult({ attempt, error: error instanceof Error ? error.message : 'Something went wrong.' });
      },
    );

    return () => {
      active = false;
    };
  }, [load, getToken, attempt]);

  const current = result?.attempt === attempt ? result : null;

  return {
    loading: current === null,
    data: current?.data,
    error: current?.error,
    retry: () => setAttempt((previous) => previous + 1),
  };
}
