import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { DesignIcon, type DesignIconName } from '@/components/ui/design-icon';
import { LinkCard } from '@/components/ui/link-card';
import { Screen } from '@/components/ui/screen';
import { colors, radius, space } from '@/theme/tokens';

// Deliberately static demonstration values, never presented as account data.
const sampleMetrics = [
  { label: 'Weekly sessions', value: '2 / 3' },
  { label: 'Reps this week', value: '72' },
  { label: 'Active streak', value: '4 days' },
];
const shortcuts = [
  { href: '/repwise-ai', label: 'RepWise', accessibleLabel: 'Open RepWise AI', icon: 'scan' },
  { href: '/macrolens', label: 'MacroLens', accessibleLabel: 'Open MacroLens food capture', icon: 'camera' },
  { href: '/assistant', label: 'Assistant', accessibleLabel: 'Open AI Assistant', icon: 'chat' },
] as const satisfies readonly { href: string; label: string; accessibleLabel: string; icon: DesignIconName }[];

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric} accessible accessibilityLabel={`${label}: ${value}. Sample data.`}>
      <AppText variant="value">{value}</AppText>
      <AppText variant="caption" color={colors.mist}>{label}</AppText>
    </View>
  );
}

export function HomeDashboard() {
  const { width, fontScale } = useWindowDimensions();
  const stackCards = width < 360 || fontScale > 1.3;

  return (
    <Screen>
      <View style={styles.greeting}>
        <View style={styles.greetingText}>
          <AppText variant="caption" color={colors.lime}>GOOD MORNING, ALEX</AppText>
          <AppText variant="title" accessibilityRole="header">READY FOR TODAY?</AppText>
        </View>
        <LinkCard href="/profile" label="Open profile and privacy" style={styles.profile}>
          <DesignIcon name="user" />
        </LinkCard>
      </View>

      <LinkCard href="/workout" label="Open GymIQ workout day detail. Full body foundations, sample workout." style={styles.workout}>
        <AppText variant="caption" color={colors.ink}>GYMIQ · DAY 01</AppText>
        <AppText variant="title" color={colors.ink}>{'FULL BODY\nFOUNDATIONS'}</AppText>
        <View style={styles.workoutSummary}>
          <AppText color={colors.ink}>3 exercises</AppText>
          <AppText color={colors.ink}>35 minutes</AppText>
          <AppText color={colors.ink}>Beginner</AppText>
        </View>
      </LinkCard>

      <View style={[styles.row, stackCards && styles.stacked]}>
        {sampleMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </View>

      <LinkCard href="/food" label="Open MacroLens nutrition diary. Sample data: 1,450 of 2,100 calories; protein 86 of 120.">
        <View style={styles.spread}>
          <AppText variant="caption" color={colors.mist}>NUTRITION TODAY</AppText>
          <AppText color={colors.lime}>1,450 / 2,100 kcal</AppText>
        </View>
        <View style={styles.protein}>
          <View style={styles.spread}>
            <AppText color={colors.mist}>Protein</AppText>
            <AppText>86 / 120</AppText>
          </View>
          <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Sample protein progress" accessibilityValue={{ min: 0, max: 120, now: 86 }}>
            <View style={styles.fill} />
          </View>
        </View>
      </LinkCard>

      <AppText variant="section" accessibilityRole="header">Your AI toolkit</AppText>
      <View style={[styles.row, stackCards && styles.stacked]}>
        {shortcuts.map((shortcut) => (
          <LinkCard key={shortcut.href} href={shortcut.href} label={shortcut.accessibleLabel} style={styles.shortcut}>
            <DesignIcon name={shortcut.icon} />
            <AppText style={styles.shortcutLabel}>{shortcut.label}</AppText>
          </LinkCard>
        ))}
      </View>
      <AppText variant="caption" color={colors.mist}>
        Sample data · Alex, the workout, and all statistics are for demonstration.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  greetingText: { flex: 1, gap: space.xs },
  profile: { width: 52, height: 52, padding: 14, alignItems: 'center', justifyContent: 'center' },
  workout: { backgroundColor: colors.lime, padding: space.xl },
  workoutSummary: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'stretch' },
  stacked: { flexDirection: 'column' },
  metric: { flex: 1, minHeight: 94, backgroundColor: colors.surface, borderRadius: radius.card, padding: space.lg, gap: space.xs },
  spread: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.xs },
  protein: { gap: space.sm },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  fill: { width: `${86 / 120 * 100}%`, height: '100%', borderRadius: radius.pill, backgroundColor: colors.lime },
  shortcut: { flex: 1, padding: space.md, alignItems: 'center' },
  shortcutLabel: { textAlign: 'center' },
});
