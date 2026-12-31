import { useAuth } from '@clerk/expo';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SelectionCard } from '@/components/gymiq/choices';
import { ErrorText, FlowScreen, LoadingState, MessageState, PrimaryButton } from '@/components/gymiq/flow-screen';
import type { FitnessGoal } from '@/lib/api';
import { getGymIQProfile, goalOptions, saveGoal } from '@/lib/gymiq';
import { useLoad } from '@/lib/use-load';
import { space } from '@/theme/tokens';

// SCRUM-102, Figma PID04.
export default function FitnessGoalScreen() {
  const { getToken } = useAuth();
  const { loading, data, error: loadError, retry } = useLoad(getGymIQProfile);
  const [choice, setChoice] = useState<FitnessGoal | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const goal = choice ?? data?.goal ?? null;

  async function handleContinue() {
    if (saving) return;
    if (!goal) {
      setError('Choose one goal to continue.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await saveGoal(getToken, goal);
      router.push('/fitness-questions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your goal could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <FlowScreen
      eyebrow="GYMIQ · STEP 1 OF 2"
      title="WHAT MOVES YOU?"
      description="Choose your main goal. You can change it later."
      step={1}
      footer={data && (
        <>
          {error !== '' && <ErrorText>{error}</ErrorText>}
          <PrimaryButton label="Continue" busy={saving} onPress={handleContinue} />
        </>
      )}
    >
      {loading && <LoadingState label="Loading your goal…" />}
      {loadError && <MessageState title="Could not load your goal" message={loadError} action="Try again" onPress={retry} />}
      {data && (
        <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel="Main fitness goal">
          {goalOptions.map((option) => (
            <SelectionCard
              key={option.value}
              role="radio"
              title={option.label}
              description={option.description}
              selected={goal === option.value}
              onPress={() => {
                if (saving) return;
                setChoice(option.value);
                setError('');
              }}
            />
          ))}
        </View>
      )}
    </FlowScreen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
