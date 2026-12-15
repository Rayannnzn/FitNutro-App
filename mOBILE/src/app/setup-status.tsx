
import { useAuth } from '@clerk/expo';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnboarding } from '@/lib/onboarding-context';
import { LogoutButton } from '@/components/ui/logout-button';
import { colors, fonts, space, radius } from '@/theme/tokens';

export default function SetupStatus() {
  const { isLoaded, isSignedIn } = useAuth();
  const { phase, error, retry } = useOnboarding();

  const hasError =
    isLoaded && isSignedIn && phase === 'error';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        <Text style={styles.brand}>
          FITNUTRO
        </Text>

        {hasError ? (
          <>
            <Text style={styles.title}>
              CONNECTION FAILED
            </Text>

            <Text style={styles.description}>
              {error}
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={styles.button}
            >
              <Text style={styles.buttonText}>
                TRY AGAIN
              </Text>
            </Pressable>

            <LogoutButton />
          </>
        ) : (
          <>
            <ActivityIndicator
              size="large"
              color={colors.lime}
            />

            <Text style={styles.title}>
              GETTING THINGS READY
            </Text>

            <Text style={styles.description}>
              Checking your account and fitness preferences...
            </Text>
          </>
        )}

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
  },

  content: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    padding: space.page,
    gap: space.xl,
  },

  brand: {
    color: colors.lime,
    fontFamily: fonts.boldCondensed,
    fontSize: 32,
  },

  title: {
    color: colors.paper,
    fontFamily: fonts.boldCondensed,
    fontSize: 28,
    textAlign: 'center',
  },

  description: {
    color: colors.mist,
    fontFamily: fonts.regular,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },

  button: {
    width: '100%',
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    padding: space.lg,
    alignItems: 'center',
  },

  buttonText: {
    color: colors.ink,
    fontFamily: fonts.boldCondensed,
    fontSize: 20,
  },
});
