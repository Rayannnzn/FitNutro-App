
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ModulePlaceholder } from '@/components/module-placeholder';
import { LogoutButton } from '@/components/ui/logout-button';
import { colors, space } from '@/theme/tokens';

export default function Profile() {
  return (
    <View style={styles.container}>

      <View style={styles.content}>
        <ModulePlaceholder
          standalone
          module="Profile"
          title="Profile and privacy"
          description="Your profile and privacy preferences will be available here."
        />
      </View>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <LogoutButton />
      </SafeAreaView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: space.page,
    backgroundColor: colors.ink,
  },
});
