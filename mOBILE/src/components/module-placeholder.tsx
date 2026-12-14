import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { LinkCard } from '@/components/ui/link-card';
import { Screen } from '@/components/ui/screen';
import { colors, layout, radius, space } from '@/theme/tokens';

type Props = {
  module: string;
  title: string;
  description: string;
  standalone?: boolean;
  shortcut?: { href: Href; label: string };
};

export function ModulePlaceholder({ module, title, description, standalone, shortcut }: Props) {
  return (
    <Screen standalone={standalone}>
      {standalone && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          style={styles.back}
        >
          <AppText color={colors.lime}>Back</AppText>
        </Pressable>
      )}
      <AppText variant="caption" color={colors.lime}>{module.toUpperCase()}</AppText>
      <AppText variant="title" accessibilityRole="header">{title}</AppText>
      <View style={styles.card}>
        <AppText variant="section">Coming soon</AppText>
        <AppText color={colors.mist}>{description}</AppText>
        <AppText variant="caption" color={colors.mist}>Placeholder screen · This feature is not available yet.</AppText>
      </View>
      {shortcut && <LinkCard href={shortcut.href} label={shortcut.label}><AppText color={colors.lime}>{shortcut.label}</AppText></LinkCard>}
      <LinkCard href="/" label="Return to Home"><AppText>Return to Home</AppText></LinkCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.xl, borderRadius: radius.card, backgroundColor: colors.surface, gap: space.md },
  back: { minHeight: layout.minimumTouchTarget, justifyContent: 'center', alignSelf: 'flex-start', paddingRight: space.page },
});
