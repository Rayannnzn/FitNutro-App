
import {
  useSignUp,
  isClerkAPIResponseError,
} from '@clerk/expo';

import { Link } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, space, radius } from '@/theme/tokens';

const RESEND_COOLDOWN = 30;

// shortcut: copy of the Clerk instance's minimum, update it if the Clerk password policy changes.
const MIN_PASSWORD_LENGTH = 15;
const PASSWORD_HINT = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;

// Extract useful error messages from Clerk.
function getClerkError(
  error: unknown,
  fallback: string
): string {
  if (isClerkAPIResponseError(error)) {
    const clerkError = error.errors[0];

    console.warn('Clerk error:', clerkError?.code);

    if (
      error.status === 429 ||
      clerkError?.code ===
        'verification_code_rate_limit_exceeded'
    ) {
      return 'Too many verification requests. Please try again later.';
    }

    return (
      clerkError?.longMessage ||
      clerkError?.message ||
      fallback
    );
  }

  return fallback;
}

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp();

  // Registration fields.
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Verification states.
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Feedback states.
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const busy = loading || fetchStatus === 'fetching';
  const coolingDown = cooldown > 0;

  // Countdown before allowing another resend request.
  useEffect(() => {
    if (!coolingDown) return;

    const timer = setInterval(() => {
      setCooldown((previous) =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [coolingDown]);

  // Activate the session after successful registration.
  async function finishSignUp() {
    if (signUp.status !== 'complete') {
      setError(
        'Additional account information is required.'
      );
      return;
    }

    const result = await signUp.finalize();

    if (result.error) {
      setError(
        getClerkError(
          result.error,
          'Unable to activate your session.'
        )
      );
    }
  }

  // Request an email verification code.
  async function sendVerificationCode() {
    setCooldown(RESEND_COOLDOWN);

    const result =
      await signUp.verifications.sendEmailCode();

    if (result.error) {
      setError(
        getClerkError(
          result.error,
          'Unable to send verification code.'
        )
      );
      return;
    }

    setCode('');
    setMessage(
      'Verification code sent to your email.'
    );
  }

  // Create a new Clerk account.
  async function handleSignUp() {
    if (busy) return;

    setError('');
    setMessage('');

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('Please complete all fields.');
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const result = await signUp.password({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        emailAddress: email.trim(),
        password,
      });

      if (result.error) {
        setError(
          getClerkError(
            result.error,
            'Unable to create your account.'
          )
        );
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setVerifying(true);

      // Handle an already completed registration.
      if (signUp.status === 'complete') {
        await finishSignUp();
        return;
      }

      // Check for missing required information.
      if (signUp.missingFields.length > 0) {
        setVerifying(false);

        setError(
          `Required information is missing: ${
            signUp.missingFields.join(', ')
          }`
        );

        return;
      }

      // Request the email verification code.
      await sendVerificationCode();

    } catch (err) {
      setError(
        getClerkError(
          err,
          'Registration failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }

  // Verify the email address.
  async function handleVerify() {
    if (busy) return;

    setError('');
    setMessage('');

    if (
      signUp.status !== 'complete' &&
      !/^\d{6}$/.test(code.trim())
    ) {
      setError(
        'Please enter a valid 6-digit verification code.'
      );
      return;
    }

    setLoading(true);

    try {
      if (signUp.status !== 'complete') {
        const result =
          await signUp.verifications.verifyEmailCode({
            code: code.trim(),
          });

        if (result.error) {
          setError(
            getClerkError(
              result.error,
              'Email verification failed.'
            )
          );
          return;
        }
      }

      // Clerk must confirm that registration is complete.
      if (signUp.status !== 'complete') {
        setError(
          'Verification is incomplete. Please check your account information.'
        );
        return;
      }

      // Activate the session.
      // Protected navigation will automatically
      // redirect the new user to onboarding.
      await finishSignUp();

    } catch (err) {
      setError(
        getClerkError(
          err,
          'Verification failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }

  // Resend with cooldown protection.
  async function resendCode() {
    if (
      busy ||
      coolingDown ||
      signUp.status === 'complete'
    ) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      await sendVerificationCode();

    } catch (err) {
      setError(
        getClerkError(
          err,
          'Unable to resend verification code.'
        )
      );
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

        <Text style={styles.brand}>
          FITNUTRO
        </Text>

        <Text style={styles.title}>
          {verifying
            ? 'VERIFY YOUR EMAIL'
            : 'CREATE ACCOUNT'}
        </Text>

        <Text style={styles.description}>
          {verifying
            ? 'Enter your email verification code.'
            : 'Start your personalized fitness journey.'}
        </Text>

        {verifying ? (
          <>
            <Text style={styles.subtitle}>
              Verification email: {email.trim()}
            </Text>

            <Text style={styles.label}>
              Verification Code
            </Text>

            <TextInput
              style={styles.input}
              value={code}
              onChangeText={(value) =>
                setCode(value.replace(/\D/g, ''))
              }
              placeholder="Enter verification code"
              placeholderTextColor={colors.fog}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              maxLength={6}
              editable={!busy}
            />

            <Pressable
              accessibilityRole="button"
              disabled={
                busy ||
                coolingDown ||
                signUp.status === 'complete'
              }
              onPress={resendCode}
              style={[
                (busy || coolingDown) &&
                  styles.disabled,
              ]}
            >
              <Text style={styles.link}>
                {coolingDown
                  ? `Resend code in ${cooldown}s`
                  : 'Resend verification code'}
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            {/* First name */}
            <Text style={styles.label}>
              First Name
            </Text>

            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Enter your first name"
              placeholderTextColor={colors.fog}
              autoCapitalize="words"
              autoComplete="given-name"
              editable={!busy}
            />

            {/* Last name */}
            <Text style={styles.label}>
              Last Name
            </Text>

            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Enter your last name"
              placeholderTextColor={colors.fog}
              autoCapitalize="words"
              autoComplete="family-name"
              editable={!busy}
            />

            {/* Email address */}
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

            {/* Password */}
            <Text style={styles.label}>
              Password
            </Text>

            <Text style={styles.subtitle}>
              {PASSWORD_HINT}
            </Text>

            <TextInput
              style={styles.input}
              accessibilityHint={PASSWORD_HINT}
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              placeholderTextColor={colors.fog}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!busy}
            />

            {/* Confirm password */}
            <Text style={styles.label}>
              Confirm Password
            </Text>

            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
              placeholderTextColor={colors.fog}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!busy}
            />
          </>
        )}

        {/* Error message */}
        {error !== '' && (
          <Text
            style={styles.error}
            accessibilityRole="alert"
          >
            {error}
          </Text>
        )}

        {/* Success message */}
        {message !== '' && (
          <Text style={styles.message}>
            {message}
          </Text>
        )}

        {/* Register or verify email */}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={
            verifying
              ? handleVerify
              : handleSignUp
          }
          style={[
            styles.button,
            busy && styles.disabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator color={colors.ink} />
          ) : (
            <Text style={styles.buttonText}>
              {verifying
                ? signUp.status === 'complete'
                  ? 'CONTINUE'
                  : 'VERIFY EMAIL'
                : 'CREATE ACCOUNT'}
            </Text>
          )}
        </Pressable>

        {/* Return to login */}
        {!busy && (
          <Link
            href="/sign-in"
            replace
            style={styles.link}
          >
            Already have an account? Sign in
          </Link>
        )}

        {/* Clerk bot protection */}
        <View nativeID="clerk-captcha" />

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
  },

  subtitle: {
    color: colors.fog,
    fontFamily: fonts.regular,
    fontSize: 14,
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
    justifyContent: 'center',
    minHeight: 56,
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
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },

  message: {
    color: colors.lime,
    fontFamily: fonts.regular,
    fontSize: 14,
  },

  link: {
    color: colors.lime,
    fontFamily: fonts.medium,
    textAlign: 'center',
    paddingVertical: space.sm,
    fontSize: 15,
  },
});
