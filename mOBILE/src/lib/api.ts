
const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

type GetToken = () => Promise<string | null>;

export type FitnessGoal =
  | 'LOSE_WEIGHT'
  | 'BUILD_MUSCLE'
  | 'BUILD_STRENGTH'
  | 'IMPROVE_ENDURANCE'
  | 'IMPROVE_FLEXIBILITY'
  | 'GENERAL_FITNESS';

export type ExperienceLevel =
  | 'BEGINNER'
  | 'INTERMEDIATE'
  | 'ADVANCED';

export type OnboardingStatus = {
  completed: boolean;
  completedAt: string | null;
  experienceLevel: ExperienceLevel | null;
  goals: FitnessGoal[];
};

export async function api<T>(
  path: string,
  getToken: GetToken,
  options: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error('Backend URL is not configured.');
  }

  const token = await getToken();

  if (!token) {
    throw new Error('Please sign in again.');
  }

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    throw new Error('Authentication failed. Please sign in again.');
  }

  if (!response.ok) {
    throw new Error('Unable to complete the request. Please try again.');
  }

  return response.json() as Promise<T>;
}

export function getOnboarding(getToken: GetToken) {
  return api<OnboardingStatus>('/onboarding', getToken);
}

export function saveOnboarding(
  getToken: GetToken,
  goal: FitnessGoal,
  experienceLevel: ExperienceLevel,
) {
  return api<OnboardingStatus>('/onboarding', getToken, {
    method: 'PUT',
    body: JSON.stringify({
      goal,
      experienceLevel,
    }),
  });
}
