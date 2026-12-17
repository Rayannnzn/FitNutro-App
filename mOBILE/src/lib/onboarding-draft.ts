
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { useEffect, useRef, useState } from 'react';

export const goals = [
  'Lose Weight',
  'Build Muscle',
  'Improve Strength',
  'General Fitness',
];

export const levels = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

type OnboardingDraft = {
  step: number;
  goal: string;
  level: string;
};

const emptyDraft: OnboardingDraft = {
  step: 0,
  goal: '',
  level: '',
};

function storageKey(userId: string) {
  return `fitnutro.onboarding.v1.${userId}`;
}

// Process storage operations in order.
let storageQueue: Promise<void> = Promise.resolve();

function enqueue<T>(
  operation: () => Promise<T>
): Promise<T> {
  const result = storageQueue.then(operation);

  storageQueue = result.then(
    () => undefined,
    () => undefined,
  );

  return result;
}

function parseDraft(raw: string | null): OnboardingDraft {
  if (!raw) return { ...emptyDraft };

  try {
    const data = JSON.parse(raw);

    const goal = goals.includes(data.goal)
      ? data.goal
      : '';

    const level = levels.includes(data.level)
      ? data.level
      : '';

    let step = Number.isInteger(data.step)
      ? Math.max(0, Math.min(data.step, 3))
      : 0;

    if (step >= 2 && !goal) step = 1;
    if (step === 3 && !level) step = 2;

    return { step, goal, level };

  } catch {
    return { ...emptyDraft };
  }
}

function readDraft(userId: string) {
  return enqueue(async () => {
    const key = storageKey(userId);

    const raw =
      Platform.OS === 'web'
        ? localStorage.getItem(key)
        : await SecureStore.getItemAsync(key);

    return parseDraft(raw);
  });
}

function writeDraft(
  userId: string,
  draft: OnboardingDraft
) {
  return enqueue(async () => {
    const key = storageKey(userId);
    const value = JSON.stringify(draft);

    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  });
}

function deleteDraft(userId: string) {
  return enqueue(async () => {
    const key = storageKey(userId);

    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  });
}

export function useOnboardingDraft(userId: string) {
  const [draft, setDraft] =
    useState<OnboardingDraft | null>(null);

  const [warning, setWarning] = useState('');

  const latestDraft =
    useRef<OnboardingDraft | null>(null);

  useEffect(() => {
    let active = true;

    readDraft(userId)
      .then((savedDraft) => {
        if (!active) return;

        latestDraft.current = savedDraft;
        setDraft(savedDraft);
      })
      .catch(() => {
        if (!active) return;

        const initial = { ...emptyDraft };

        latestDraft.current = initial;
        setDraft(initial);

        setWarning(
          'Previous setup could not be restored.'
        );
      });

    return () => {
      active = false;
    };
  }, [userId]);

  function updateDraft(
    changes: Partial<OnboardingDraft>
  ) {
    if (!latestDraft.current) return;

    const updated = {
      ...latestDraft.current,
      ...changes,
    };

    latestDraft.current = updated;
    setDraft(updated);

    void writeDraft(userId, updated)
      .then(() => setWarning(''))
      .catch(() => {
        setWarning(
          'Your progress could not be saved locally.'
        );
      });
  }

  function clearDraft() {
    return deleteDraft(userId);
  }

  return {
    draft,
    warning,
    updateDraft,
    clearDraft,
  };
}
