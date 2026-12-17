
import { Link } from 'expo-router';
import { useSignIn } from '@clerk/expo';
import { useState } from 'react';
import {
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, space, radius } from '@/theme/tokens';

export default function SignInScreen() {
  const { signIn, fetchStatus } = useSignIn();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const busy = loading || fetchStatus === 'fetching';

  // Handle email and password authentication.
  async function handleSignIn() {
    if (busy) return;

    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      const result = await signIn.password({
        emailAddress: email.trim(),
        password,
      });

      if (result.error) {
        setError('Unable to sign in. Check your credentials.');
        return;
      }

      if (signIn.status === 'complete') {
        const result = await signIn.finalize();

        if (result.error) {
          setError('Unable to activate your session.');
        }

      } else if (
        signIn.status === 'needs_client_trust' ||
        signIn.status === 'needs_second_factor'
      ) {
        const emailFactor =
          signIn.supportedSecondFactors.find(
            (factor) => factor.strategy === 'email_code'
          );

        if (!emailFactor) {
          setError('Additional verification is required.');
          return;
        }

        const result = await signIn.mfa.sendEmailCode();

        if (result.error) {
          setError('Unable to send verification code.');
          return;
        }

        setPassword('');
        setNeedsCode(true);

      } else {
        setError('Additional authentication is required.');
      }

    } catch {
      setError('Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Handle additional email verification.
  async function handleVerify() {
    if (busy) return;

    setError('');

    if (!code.trim()) {
      setError('Please enter your verification code.');
      return;
    }

    setLoading(true);

    try {
      const result = await signIn.mfa.verifyEmailCode({
        code: code.trim(),
      });

      if (result.error || signIn.status !== 'complete') {
        setError('Invalid or incomplete verification.');
        return;
      }

      const session = await signIn.finalize();

      if (session.error) {
        setError('Unable to activate your session.');
      }

    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.brand}>FITNUTRO</Text>

        <Text style={styles.title}>
          {needsCode ? 'VERIFY YOUR EMAIL' : 'WELCOME BACK'}
        </Text>

        <Text style={styles.description}>
          {needsCode
            ? 'Enter the verification code sent to your email.'
            : 'Sign in to continue your fitness journey.'}
        </Text>

        {needsCode ? (
          <>
            <Text style={styles.label}>
              Verification Code
            </Text>

            <TextInput
              style={styles.input}
              value={code}
              onChangeText={setCode}
              placeholder="Enter verification code"
              placeholderTextColor={colors.fog}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              editable={!busy}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>
              Email Address
            </Text>

            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor={colors.fog}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!busy}
            />

            <Text style={styles.label}>
              Password
            </Text>

            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={colors.fog}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              editable={!busy}
            />
          </>
        )}

        {/* Authentication errors */}
        {error !== '' && (
          <Text
            style={styles.error}
            accessibilityRole="alert"
          >
            {error}
          </Text>
        )}

        {/* Login or verification button */}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={needsCode ? handleVerify : handleSignIn}
          style={[
            styles.button,
            busy && styles.disabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator color={colors.ink} />
          ) : (
            <Text style={styles.buttonText}>
              {needsCode ? 'VERIFY CODE' : 'SIGN IN'}
            </Text>
          )}
        </Pressable>

        {/* Navigate to registration */}
        {!needsCode && !busy && (
          <Link
            href="/sign-up"
            replace
            style={styles.link}
          >
            New to FitNutro? Create an account
          </Link>
        )}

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
    justifyContent: 'center',
    padding: space.page,
    gap: space.lg,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  brand: {
    color: colors.lime,
    fontFamily: fonts.boldCondensed,
    fontSize: 32,
    marginBottom: 24,
  },

  title: {
    color: colors.paper,
    fontFamily: fonts.boldCondensed,
    fontSize: 40,
  },

  description: {
    color: colors.mist,
    fontFamily: fonts.regular,
    fontSize: 16,
    marginBottom: 16,
  },

  label: {
    color: colors.paper,
    fontFamily: fonts.medium,
    fontSize: 16,
  },

  input: {
    backgroundColor: colors.surface,
    color: colors.paper,
    fontFamily: fonts.regular,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.surfaceRaised,
    padding: space.lg,
    fontSize: 16,
    minHeight: 56,
  },

  button: {
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    padding: space.lg,
    alignItems: 'center',
    marginTop: 16,
    minHeight: 56,
    justifyContent: 'center',
  },

  buttonText: {
    color: colors.ink,
    fontFamily: fonts.boldCondensed,
    fontSize: 22,
  },

  disabled: {
    opacity: 0.5,
  },

  error: {
    color: '#ff7777',
    fontFamily: fonts.medium,
    fontSize: 14,
  },

  link: {
    color: colors.lime,
    fontFamily: fonts.medium,
    textAlign: 'center',
    paddingVertical: space.lg,
    fontSize: 15,
  },
});
