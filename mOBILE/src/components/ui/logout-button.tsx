
import { useAuth } from '@clerk/expo';
import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { colors, fonts, space, radius } from '@/theme/tokens';

export function LogoutButton() {
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setLoading(true);
    setError('');

    try {
      await signOut();
    } catch {
      setError('Unable to log out. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        disabled={loading}
        onPress={handleLogout}
        style={[styles.button, loading && styles.disabled]}
      >
        {loading ? (
          <ActivityIndicator color={colors.lime} />
        ) : (
          <Text style={styles.text}>LOG OUT</Text>
        )}
      </Pressable>

      {error !== '' && (
        <Text style={styles.error}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.surface,
    borderColor: colors.lime,
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: space.lg,
    alignItems: 'center',
    marginVertical: space.lg,
    minHeight: 48,
  },
  text: {
    color: colors.lime,
    fontFamily: fonts.boldCondensed,
    fontSize: 20,
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    color: '#ff7777',
    fontFamily: fonts.regular,
    marginTop: space.sm,
  },
});
