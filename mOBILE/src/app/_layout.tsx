
import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';

import { ClerkProvider, useAuth } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { colors } from '@/theme/tokens';

import {
  OnboardingProvider,
  useOnboarding,
} from '@/lib/onboarding-context';

void SplashScreen.preventAutoHideAsync();

export { ErrorBoundary } from 'expo-router';

const publishableKey =
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';

if (!publishableKey) {
  throw new Error(
    'Missing Clerk Publishable Key in .env'
  );
}

function RootNavigation() {
  const { isLoaded, isSignedIn } = useAuth();
  const { phase } = useOnboarding();

  const signedOut =
    isLoaded && !isSignedIn;

  const checkingAccount =
    !isLoaded ||
    (
      !!isSignedIn &&
      (phase === 'checking' || phase === 'error')
    );

  const requiresOnboarding =
    isLoaded &&
    !!isSignedIn &&
    phase === 'incomplete';

  const canAccessDashboard =
    isLoaded &&
    !!isSignedIn &&
    phase === 'complete';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
        contentStyle: {
          backgroundColor: colors.ink,
        },
      }}
    >

      {/* Login and registration */}
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>

      {/* Loading and connection errors */}
      <Stack.Protected guard={checkingAccount}>
        <Stack.Screen name="setup-status" />
      </Stack.Protected>

      {/* First-time onboarding */}
      <Stack.Protected guard={requiresOnboarding}>
        <Stack.Screen
          name="onboarding"
          options={{
            gestureEnabled: false,
          }}
        />
      </Stack.Protected>

      {/* Completed and authenticated users */}
      <Stack.Protected guard={canAccessDashboard}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="workout" />
        <Stack.Screen name="fitness-goal" />
        <Stack.Screen name="fitness-questions" />
        <Stack.Screen name="exercise-suggestions" />
        <Stack.Screen name="macrolens" />
        <Stack.Screen name="repwise-ai" />
      </Stack.Protected>

    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    BarlowCondensed_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hide();
    }
  }, [loaded, error]);

  if (error) throw error;
  if (!loaded) return null;

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      tokenCache={tokenCache}
    >
      <OnboardingProvider>
        <StatusBar style="light" />
        <RootNavigation />
      </OnboardingProvider>
    </ClerkProvider>
  );
}
