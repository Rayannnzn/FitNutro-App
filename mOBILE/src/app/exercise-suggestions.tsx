import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SelectionCard } from '@/components/gymiq/choices';
import { ErrorText, FlowScreen, LoadingState, MessageState, PrimaryButton } from '@/components/gymiq/flow-screen';
import { AppText } from '@/components/ui/app-text';
import { equipmentOptions, labelOf, levelOptions, loadSuggestions, type ExerciseSuggestion } from '@/lib/gymiq';
import { useLoad } from '@/lib/use-load';
import { colors, layout, radius, space } from '@/theme/tokens';

function summary(exercise: ExerciseSuggestion) {
  const equipment = exercise.equipment.map((item) => labelOf(equipmentOptions, item)).join(', ') || 'Bodyweight';
  return `${exercise.primaryMuscle} · ${equipment} · ${labelOf(levelOptions, exercise.difficulty)}`;
}

// SCRUM-111. Figma has no frame for this screen; it follows the cards of PID10.
export default function ExerciseSuggestionsScreen() {
  const { loading, data, error: loadError, retry } = useLoad(loadSuggestions);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');

  function toggle(id: string) {
    setSelected((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
    setConfirmed(false);
    setError('');
  }

  function handleConfirm() {
    if (selected.length === 0) {
      setError('Select at least one exercise.');
      return;
    }
    setConfirmed(true);
  }

  const count = selected.length === 1 ? '1 exercise' : `${selected.length} exercises`;

  if (data?.missing) return <Redirect href={data.missing === 'goal' ? '/fitness-goal' : '/fitness-questions'} />;

  return (
    <FlowScreen
      eyebrow="GYMIQ · SUGGESTIONS"
      title="PICKED FOR YOU"
      description="Review each exercise, then select the ones you want."
      footer={!!data?.exercises.length && (
        <>
          {error !== '' && <ErrorText>{error}</ErrorText>}
          {confirmed && (
            <AppText color={colors.mist} accessibilityLiveRegion="polite">
              {`${count} selected. Workout plans are not available yet, so your selection is kept only while this screen is open.`}
            </AppText>
          )}
          <PrimaryButton label={selected.length ? `Confirm ${count}` : 'Confirm selection'} onPress={handleConfirm} />
        </>
      )}
    >
      {loading && <LoadingState label="Finding exercises for you…" />}
      {loadError && <MessageState title="Could not load suggestions" message={loadError} action="Try again" onPress={retry} />}
      {data?.exercises.length === 0 && (
        <MessageState
          title="No matching exercises"
          message="No supported exercise fits your goal, experience and equipment. Try changing your answers."
          action="Change my answers"
          onPress={() => router.replace('/fitness-questions')}
        />
      )}
      {data?.exercises.map((exercise) => {
        const expanded = open === exercise.id;
        return (
          <View key={exercise.id} style={styles.item}>
            <SelectionCard
              role="checkbox"
              title={exercise.name}
              description={summary(exercise)}
              selected={selected.includes(exercise.id)}
              onPress={() => toggle(exercise.id)}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${expanded ? 'Hide' : 'Show'} details for ${exercise.name}`}
              accessibilityState={{ expanded }}
              aria-expanded={expanded}
              onPress={() => setOpen(expanded ? null : exercise.id)}
              style={styles.detailsButton}
            >
              <AppText color={colors.lime}>{expanded ? 'Hide details' : 'Show details'}</AppText>
            </Pressable>
            {expanded && (
              <View style={styles.details}>
                <AppText color={colors.lime}>{exercise.reason}</AppText>
                {exercise.instructions.map((step, index) => (
                  <AppText key={step} color={colors.mist}>{`${index + 1}. ${step}`}</AppText>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  item: { gap: space.xs },
  detailsButton: { minHeight: layout.minimumTouchTarget, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: space.lg },
  details: { backgroundColor: colors.surface, borderRadius: radius.card, padding: space.lg, gap: space.sm },
});
