import { useAuth } from '@clerk/expo';
import { router } from 'expo-router';
import { useState } from 'react';

import { ChipQuestion } from '@/components/gymiq/choices';
import { ErrorText, FlowScreen, LoadingState, MessageState, PrimaryButton } from '@/components/gymiq/flow-screen';
import {
  dayOptions,
  equipmentOptions,
  getFitnessAnswers,
  getGymIQProfile,
  levelOptions,
  minuteOptions,
  saveFitnessAnswers,
  type FitnessAnswers,
} from '@/lib/gymiq';
import { ApiError } from '@/lib/api';
import { useLoad } from '@/lib/use-load';

type Field = keyof FitnessAnswers;

// Saved answers first; otherwise start from the level chosen during onboarding.
async function loadAnswers(getToken: () => Promise<string | null>): Promise<Partial<FitnessAnswers>> {
  const saved = await getFitnessAnswers(getToken);
  if (saved) return saved;
  const { experienceLevel } = await getGymIQProfile(getToken);
  return experienceLevel ? { experienceLevel } : {};
}

// SCRUM-105, Figma PID05 and PID07.
export default function FitnessQuestionsScreen() {
  const { getToken } = useAuth();
  const { loading, data, error: loadError, retry } = useLoad(loadAnswers);
  const [changes, setChanges] = useState<Partial<FitnessAnswers>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const { experienceLevel, equipment = [], daysPerWeek, sessionMinutes } = { ...data, ...changes };

  const missing: Partial<Record<Field, string>> = {
    experienceLevel: experienceLevel ? undefined : 'Choose your experience.',
    equipment: equipment.length > 0 ? undefined : 'Choose at least one option.',
    daysPerWeek: daysPerWeek ? undefined : 'Choose how many days you can train.',
    sessionMinutes: sessionMinutes ? undefined : 'Choose how long you can train.',
  };

  function answer(change: Partial<FitnessAnswers>) {
    if (saving) return;
    setChanges((previous) => ({ ...previous, ...change }));
    setError('');
  }

  async function handleSubmit() {
    if (saving) return;
    if (!experienceLevel || equipment.length === 0 || !daysPerWeek || !sessionMinutes) {
      setShowMissing(true);
      setError('Answer every question to continue.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await saveFitnessAnswers(getToken, { experienceLevel, equipment, daysPerWeek, sessionMinutes });
      router.push('/exercise-suggestions');
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setError('Some answers were not accepted. Check them and save again.');
      } else {
        setError(err instanceof Error ? err.message : 'Your answers could not be saved.');
      }
    } finally {
      setSaving(false);
    }
  }

  const errorFor = (field: Field) => (showMissing ? missing[field] : undefined);

  return (
    <FlowScreen
      eyebrow="GYMIQ · STEP 2 OF 2"
      title="MAKE IT YOURS"
      description="A few details help GymIQ fit your routine."
      step={2}
      footer={data && (
        <>
          {error !== '' && <ErrorText>{error}</ErrorText>}
          <PrimaryButton label="See my exercises" busy={saving} onPress={handleSubmit} />
        </>
      )}
    >
      {loading && <LoadingState label="Loading your answers…" />}
      {loadError && <MessageState title="Could not load your answers" message={loadError} action="Try again" onPress={retry} />}
      {data && (
        <>
          <ChipQuestion
            label="Fitness experience"
            options={levelOptions}
            selected={experienceLevel ? [experienceLevel] : []}
            error={errorFor('experienceLevel')}
            onToggle={(value) => answer({ experienceLevel: value })}
          />
          <ChipQuestion
            label="Available equipment"
            multiple
            options={equipmentOptions}
            selected={equipment}
            error={errorFor('equipment')}
            onToggle={(value) => answer({
              equipment: equipment.includes(value) ? equipment.filter((item) => item !== value) : [...equipment, value],
            })}
          />
          <ChipQuestion
            label="Workout days per week"
            options={dayOptions}
            selected={daysPerWeek ? [daysPerWeek] : []}
            error={errorFor('daysPerWeek')}
            onToggle={(value) => answer({ daysPerWeek: value })}
          />
          <ChipQuestion
            label="Time available per session"
            options={minuteOptions}
            selected={sessionMinutes ? [sessionMinutes] : []}
            error={errorFor('sessionMinutes')}
            onToggle={(value) => answer({ sessionMinutes: value })}
          />
        </>
      )}
    </FlowScreen>
  );
}
