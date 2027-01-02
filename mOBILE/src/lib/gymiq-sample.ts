import type { ExperienceLevel, FitnessGoal } from '@/lib/api';
import type { EquipmentOption, ExerciseSuggestion, FitnessAnswers, GymIQProfile } from '@/lib/gymiq';

// Demonstration data for EXPO_PUBLIC_GYMIQ_SAMPLE=true. Nothing here is saved to an account.
// Delete this file once the Sprint 2 API is connected.
type SampleExercise = Omit<ExerciseSuggestion, 'reason'> & { goals: FitnessGoal[] };

const every: FitnessGoal[] = ['BUILD_STRENGTH', 'BUILD_MUSCLE', 'LOSE_WEIGHT', 'GENERAL_FITNESS', 'IMPROVE_ENDURANCE', 'IMPROVE_FLEXIBILITY'];

function exercise(
  name: string,
  primaryMuscle: string,
  difficulty: ExperienceLevel,
  equipment: EquipmentOption[],
  goals: FitnessGoal[],
  instructions: string[],
): SampleExercise {
  return { id: name, name, primaryMuscle, difficulty, equipment, goals, instructions };
}

const catalog: SampleExercise[] = [
  exercise('Bodyweight squat', 'Lower body', 'BEGINNER', ['BODYWEIGHT'], every, ['Stand with feet shoulder-width apart.', 'Sit back and down, keeping your chest up.', 'Push through your feet to stand.']),
  exercise('Reverse lunge', 'Lower body', 'BEGINNER', ['BODYWEIGHT'], ['BUILD_STRENGTH', 'LOSE_WEIGHT', 'GENERAL_FITNESS'], ['Step one foot back.', 'Lower until both knees are bent.', 'Push off the front foot to return, then switch sides.']),
  exercise('Dumbbell row', 'Back', 'BEGINNER', ['DUMBBELLS'], ['BUILD_STRENGTH', 'BUILD_MUSCLE'], ['Hinge forward with a flat back.', 'Pull the dumbbell towards your hip.', 'Lower it with control.']),
  exercise('Dumbbell curl', 'Upper body', 'BEGINNER', ['DUMBBELLS'], ['BUILD_MUSCLE'], ['Hold the dumbbells at your sides.', 'Curl up without swinging.', 'Lower slowly.']),
  exercise('Band pull-apart', 'Shoulders', 'BEGINNER', ['BANDS'], ['BUILD_STRENGTH', 'GENERAL_FITNESS'], ['Hold the band at chest height.', 'Pull it apart until it touches your chest.', 'Return slowly.']),
  exercise('Push-up', 'Chest', 'INTERMEDIATE', ['BODYWEIGHT'], every, ['Start in a straight-arm plank.', 'Lower your chest towards the floor.', 'Press back up, keeping your body straight.']),
  exercise('Goblet squat', 'Lower body', 'INTERMEDIATE', ['DUMBBELLS'], ['BUILD_STRENGTH', 'BUILD_MUSCLE'], ['Hold one dumbbell at your chest.', 'Squat between your knees.', 'Stand up tall.']),
  exercise('Bulgarian split squat', 'Lower body', 'ADVANCED', ['DUMBBELLS'], ['BUILD_STRENGTH', 'BUILD_MUSCLE'], ['Rest your back foot on a low bench.', 'Lower straight down.', 'Push through the front foot to stand.']),
];

const levels: ExperienceLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

let goal: FitnessGoal | null = null;
let answers: FitnessAnswers | null = null;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export const sampleGymIQ = {
  async getProfile(): Promise<GymIQProfile> {
    await wait();
    return { goal, experienceLevel: answers?.experienceLevel ?? null };
  },
  async saveGoal(next: FitnessGoal) {
    await wait();
    goal = next;
  },
  async getAnswers() {
    await wait();
    return answers;
  },
  async saveAnswers(next: FitnessAnswers) {
    await wait();
    answers = next;
  },
  async getSuggestions(): Promise<ExerciseSuggestion[]> {
    await wait();
    const saved = answers;
    const savedGoal = goal;
    if (!saved || !savedGoal) return [];
    const maximum = levels.indexOf(saved.experienceLevel);
    return catalog
      .filter((item) => item.goals.includes(savedGoal))
      .filter((item) => levels.indexOf(item.difficulty) <= maximum)
      .filter((item) => item.equipment.every((needed) => needed === 'BODYWEIGHT' || saved.equipment.includes(needed)))
      .map(({ goals: _goals, ...item }) => ({ ...item, reason: 'Fits your goal, experience and equipment.' }));
  },
};
