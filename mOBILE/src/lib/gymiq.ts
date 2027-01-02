import { api, getOnboarding, type ExperienceLevel, type FitnessGoal } from '@/lib/api';
import { sampleGymIQ } from '@/lib/gymiq-sample';

type GetToken = () => Promise<string | null>;

export type EquipmentOption = 'BODYWEIGHT' | 'DUMBBELLS' | 'BANDS';

export type FitnessAnswers = {
  experienceLevel: ExperienceLevel;
  equipment: EquipmentOption[];
  daysPerWeek: number;
  sessionMinutes: number;
};

export type ExerciseSuggestion = {
  id: string;
  name: string;
  primaryMuscle: string;
  difficulty: ExperienceLevel;
  equipment: EquipmentOption[];
  instructions: string[];
  reason: string;
};

export type GymIQProfile = {
  goal: FitnessGoal | null;
  experienceLevel: ExperienceLevel | null;
};

// Every goal the API supports. First-time onboarding offers the first four, with the same names.
export const goalOptions: { value: FitnessGoal; label: string; description: string }[] = [
  { value: 'BUILD_STRENGTH', label: 'Improve Strength', description: 'Get stronger with structured training.' },
  { value: 'BUILD_MUSCLE', label: 'Build Muscle', description: 'Add size with steady, repeatable work.' },
  { value: 'LOSE_WEIGHT', label: 'Lose Weight', description: 'Connect your workouts and nutrition.' },
  { value: 'GENERAL_FITNESS', label: 'General Fitness', description: 'Build a consistent, balanced routine.' },
  { value: 'IMPROVE_ENDURANCE', label: 'Improve Endurance', description: 'Keep going for longer with less effort.' },
  { value: 'IMPROVE_FLEXIBILITY', label: 'Improve Flexibility', description: 'Move more freely with regular stretching.' },
];

export const levelOptions: { value: ExperienceLevel; label: string }[] = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];

export const equipmentOptions: { value: EquipmentOption; label: string }[] = [
  { value: 'BODYWEIGHT', label: 'Bodyweight' },
  { value: 'DUMBBELLS', label: 'Dumbbells' },
  { value: 'BANDS', label: 'Bands' },
];

export const dayOptions = [2, 3, 4, 5, 6].map((value) => ({ value, label: `${value} days` }));
export const minuteOptions = [20, 35, 45, 60].map((value) => ({ value, label: `${value} min` }));

export function labelOf<T>(options: { value: T; label: string }[], value: T) {
  return options.find((option) => option.value === value)?.label ?? String(value);
}

/** Sample mode never calls the API. Screens must show a "Sample data" note while it is on. */
export const usesSampleData = process.env.EXPO_PUBLIC_GYMIQ_SAMPLE === 'true';

export async function getGymIQProfile(getToken: GetToken): Promise<GymIQProfile> {
  if (usesSampleData) return sampleGymIQ.getProfile();
  const setup = await getOnboarding(getToken);
  return { goal: setup.goals[0] ?? null, experienceLevel: setup.experienceLevel };
}

// The four calls below need the Sprint 2 backend tasks. Until those routes exist they fail,
// and the screens show their error state.

/** SCRUM-103 */
export async function saveGoal(getToken: GetToken, goal: FitnessGoal): Promise<void> {
  if (usesSampleData) return sampleGymIQ.saveGoal(goal);
  await api('/goals', getToken, { method: 'PUT', body: JSON.stringify({ goal }) });
}

/** SCRUM-106. The API answers null when the user has not completed the questionnaire. */
export async function getFitnessAnswers(getToken: GetToken): Promise<FitnessAnswers | null> {
  if (usesSampleData) return sampleGymIQ.getAnswers();
  return api<FitnessAnswers | null>('/fitness-assessment', getToken);
}

/** SCRUM-106 */
export async function saveFitnessAnswers(getToken: GetToken, answers: FitnessAnswers): Promise<void> {
  if (usesSampleData) return sampleGymIQ.saveAnswers(answers);
  await api('/fitness-assessment', getToken, { method: 'PUT', body: JSON.stringify(answers) });
}

/** SCRUM-110. The API filters by the saved goal, level and equipment. */
export async function getExerciseSuggestions(getToken: GetToken): Promise<ExerciseSuggestion[]> {
  if (usesSampleData) return sampleGymIQ.getSuggestions();
  return api<ExerciseSuggestion[]>('/exercises/suggestions', getToken);
}

export type SuggestionsResult = {
  exercises: ExerciseSuggestion[];
  /** The step the user has not completed yet. Without it the API has nothing to suggest. */
  missing: 'goal' | 'answers' | null;
};

/** The API returns an empty list both when nothing matches and when a step is missing, so that is checked here. */
export async function loadSuggestions(getToken: GetToken): Promise<SuggestionsResult> {
  const exercises = await getExerciseSuggestions(getToken);
  if (exercises.length) return { exercises, missing: null };
  const [profile, answers] = await Promise.all([getGymIQProfile(getToken), getFitnessAnswers(getToken)]);
  return { exercises, missing: !profile.goal ? 'goal' : !answers ? 'answers' : null };
}
