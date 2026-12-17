
import { useAuth } from '@clerk/expo';
import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, space, radius } from '@/theme/tokens';

import {
  saveOnboarding,
  type FitnessGoal,
  type ExperienceLevel,
} from '@/lib/api';

import { useOnboarding } from '@/lib/onboarding-context';

import {
  goals,
  levels,
  useOnboardingDraft,
} from '@/lib/onboarding-draft';

import { LogoutButton } from '@/components/ui/logout-button';

const goalValues: Record<string, FitnessGoal> = {
  'Lose Weight': 'LOSE_WEIGHT',
  'Build Muscle': 'BUILD_MUSCLE',
  'Improve Strength': 'BUILD_STRENGTH',
  'General Fitness': 'GENERAL_FITNESS',
};

const levelValues: Record<string, ExperienceLevel> = {
  Beginner: 'BEGINNER',
  Intermediate: 'INTERMEDIATE',
  Advanced: 'ADVANCED',
};

export default function Onboarding() {
  const { userId } = useAuth();

  if (!userId) return null;

  return (
    <OnboardingForm
      key={userId}
      userId={userId}
    />
  );
}

function OnboardingForm({
  userId,
}: {
  userId: string;
}) {
  const { getToken } = useAuth();
  const { markCompleted } = useOnboarding();

  const {
    draft,
    warning,
    updateDraft,
    clearDraft,
  } = useOnboardingDraft(userId);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Restore previous onboarding progress.
  if (!draft) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingScreen}>
          <ActivityIndicator
            size="large"
            color={colors.lime}
          />

          <Text style={styles.description}>
            Restoring your progress...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const { step, goal, level } = draft;

  const canContinue =
    step === 0 ||
    (step === 1 && goal !== '') ||
    (step === 2 && level !== '');

  const options = step === 1 ? goals : levels;
  const selected = step === 1 ? goal : level;

  function handleContinue() {
    if (!canContinue || saving) return;

    setError('');

    updateDraft({
      step: Math.min(step + 1, 3),
    });
  }

  function handleBack() {
    if (saving) return;

    setError('');

    updateDraft({
      step: Math.max(step - 1, 0),
    });
  }

  function handleSelect(option: string) {
    if (saving) return;

    if (step === 1) {
      updateDraft({ goal: option });
    } else if (step === 2) {
      updateDraft({ level: option });
    }
  }

  // Save final preferences to PostgreSQL.
  async function handleComplete() {
    if (saving) return;

    setError('');

    const selectedGoal = goalValues[goal];
    const selectedLevel = levelValues[level];

    if (!selectedGoal || !selectedLevel) {
      setError('Please complete all setup choices.');
      return;
    }

    setSaving(true);

    try {
      const result = await saveOnboarding(
        getToken,
        selectedGoal,
        selectedLevel,
      );

      if (!result.completed) {
        throw new Error(
          'Onboarding could not be completed.'
        );
      }

      // Clear the local draft only after database saving.
      try {
        await clearDraft();
      } catch {
        console.warn(
          'Completed onboarding draft could not be removed.'
        );
      }

      // Protected navigation opens the dashboard.
      markCompleted();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your preferences.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.brand}>
          FITNUTRO
        </Text>

        {/* Progress indicator */}
        <View style={styles.progress}>
          {[0, 1, 2, 3].map((item) => (
            <View
              key={item}
              style={[
                styles.progressBar,
                item <= step && styles.activeBar,
              ]}
            />
          ))}
        </View>

        <Text style={styles.subtitle}>
          Step {step + 1} of 4
        </Text>

        {warning !== '' && (
          <Text
            style={styles.warning}
            accessibilityRole="alert"
          >
            {warning}
          </Text>
        )}

        {/* Step 1: Welcome */}
        {step === 0 && (
          <View style={styles.body}>
            <Text style={styles.title}>
              WELCOME TO FITNUTRO
            </Text>

            <Text style={styles.description}>
              Your personal AI-powered fitness companion.
              Let&apos;s personalize your fitness journey.
            </Text>

            <View style={styles.feature}>
              <Text style={styles.optionText}>
                GymIQ — Personalized Workout Plans
              </Text>
            </View>

            <View style={styles.feature}>
              <Text style={styles.optionText}>
                MacroLens — Smart Nutrition Tracking
              </Text>
            </View>

            <View style={styles.feature}>
              <Text style={styles.optionText}>
                RepWise AI — Workout Form Analysis
              </Text>
            </View>
          </View>
        )}

        {/* Step 2 and 3: Fitness preferences */}
        {(step === 1 || step === 2) && (
          <View style={styles.body}>
            <Text style={styles.title}>
              {step === 1
                ? 'WHAT IS YOUR GOAL?'
                : 'YOUR FITNESS LEVEL'}
            </Text>

            <Text style={styles.description}>
              {step === 1
                ? 'Choose your primary fitness goal.'
                : 'Select your current experience level.'}
            </Text>

            {options.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: selected === option,
                }}
                onPress={() => handleSelect(option)}
                style={[
                  styles.option,
                  selected === option &&
                    styles.selectedOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    selected === option &&
                      styles.selectedOptionText,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Step 4: Review */}
        {step === 3 && (
          <View style={styles.body}>
            <Text style={styles.title}>
              REVIEW YOUR SETUP
            </Text>

            <View style={styles.feature}>
              <Text style={styles.subtitle}>
                Fitness Goal
              </Text>

              <Text style={styles.optionText}>
                {goal}
              </Text>
            </View>

            <View style={styles.feature}>
              <Text style={styles.subtitle}>
                Experience Level
              </Text>

              <Text style={styles.optionText}>
                {level}
              </Text>
            </View>

            <Text style={styles.description}>
              Review your preferences and complete
              your setup to start your fitness journey.
            </Text>

            {error !== '' && (
              <Text
                style={styles.error}
                accessibilityRole="alert"
              >
                {error}
              </Text>
            )}
          </View>
        )}

        {/* Continue button */}
        {step < 3 && (
          <Pressable
            accessibilityRole="button"
            disabled={!canContinue}
            onPress={handleContinue}
            style={[
              styles.button,
              !canContinue && styles.disabled,
            ]}
          >
            <Text style={styles.buttonText}>
              {step === 0
                ? 'GET STARTED'
                : step === 2
                  ? 'REVIEW SETUP'
                  : 'CONTINUE'}
            </Text>
          </Pressable>
        )}

        {/* Complete setup */}
        {step === 3 && (
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={handleComplete}
            style={[
              styles.button,
              saving && styles.disabled,
            ]}
          >
            {saving ? (
              <View style={styles.loadingContent}>
                <ActivityIndicator color={colors.ink} />

                <Text style={styles.buttonText}>
                  SAVING...
                </Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>
                COMPLETE SETUP
              </Text>
            )}
          </Pressable>
        )}

        {/* Back button */}
        {step > 0 && (
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={handleBack}
            style={[
              styles.backButton,
              saving && styles.disabled,
            ]}
          >
            <Text style={styles.description}>
              Back
            </Text>
          </Pressable>
        )}

        {/* Logout retains incomplete setup */}
        {!saving && <LogoutButton />}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
  },

  content: {
    flexGrow: 1,
    padding: space.page,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.lg,
    padding: space.page,
  },

  brand: {
    color: colors.lime,
    fontFamily: fonts.boldCondensed,
    fontSize: 28,
  },

  progress: {
    flexDirection: 'row',
    gap: space.sm,
    marginVertical: space.xl,
  },

  progressBar: {
    flex: 1,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
  },

  activeBar: {
    backgroundColor: colors.lime,
  },

  subtitle: {
    color: colors.fog,
    fontFamily: fonts.medium,
    fontSize: 14,
  },

  body: {
    flex: 1,
    paddingVertical: 32,
    gap: space.lg,
  },

  title: {
    color: colors.paper,
    fontFamily: fonts.boldCondensed,
    fontSize: 38,
    lineHeight: 42,
  },

  description: {
    color: colors.mist,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
  },

  feature: {
    backgroundColor: colors.surface,
    padding: space.xl,
    borderRadius: radius.card,
    gap: space.sm,
  },

  option: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.surfaceRaised,
    padding: space.xl,
    borderRadius: radius.card,
  },

  selectedOption: {
    borderColor: colors.lime,
  },

  selectedOptionText: {
    color: colors.lime,
  },

  optionText: {
    color: colors.paper,
    fontFamily: fonts.medium,
    fontSize: 18,
  },

  button: {
    backgroundColor: colors.lime,
    padding: space.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },

  buttonText: {
    color: colors.ink,
    fontFamily: fonts.boldCondensed,
    fontSize: 20,
  },

  disabled: {
    opacity: 0.4,
  },

  backButton: {
    alignItems: 'center',
    padding: space.lg,
  },

  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },

  error: {
    color: '#ff7777',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },

  warning: {
    color: '#ffbf69',
    fontFamily: fonts.regular,
    fontSize: 14,
    marginTop: space.sm,
  },
});
