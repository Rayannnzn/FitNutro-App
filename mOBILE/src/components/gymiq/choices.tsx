import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, fonts, layout, radius, space } from '@/theme/tokens';

type CardProps = {
  title: string;
  description: string;
  selected: boolean;
  role: 'radio' | 'checkbox';
  onPress: () => void;
};

/** Figma "Selection card". */
export function SelectionCard({ title, description, selected, role, onPress }: CardProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={`${title}. ${description}`}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.cardText}>
        <AppText style={styles.cardTitle}>{title}</AppText>
        <AppText color={colors.mist}>{description}</AppText>
      </View>
      <AppText color={selected ? colors.lime : colors.fog} style={styles.mark}>{selected ? '✓' : '+'}</AppText>
    </Pressable>
  );
}

type ChipProps<T> = {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  multiple?: boolean;
  error?: string;
  onToggle: (value: T) => void;
};

/** One question answered with pills, as in Figma PID05 and PID07. */
export function ChipQuestion<T extends string | number>({ label, options, selected, multiple, error, onToggle }: ChipProps<T>) {
  return (
    <View style={styles.question} accessibilityRole={multiple ? undefined : 'radiogroup'} accessibilityLabel={label}>
      <AppText variant="caption" color={colors.mist}>{label.toUpperCase()}</AppText>
      <View style={styles.chips}>
        {options.map((option) => {
          const active = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: active }}
              aria-checked={active}
              onPress={() => onToggle(option.value)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <AppText color={active ? colors.ink : colors.mist}>{option.label}</AppText>
            </Pressable>
          );
        })}
      </View>
      {error && <AppText color="#ff7777" accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md,
    borderRadius: radius.card, borderWidth: 1, borderColor: colors.surfaceRaised, backgroundColor: colors.surface,
  },
  cardSelected: { borderColor: colors.lime },
  cardText: { flex: 1, gap: space.xs },
  cardTitle: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  mark: { width: 24, textAlign: 'center', fontSize: 20, lineHeight: 24 },
  question: { gap: space.sm, marginTop: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: layout.minimumTouchTarget, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  chipActive: { backgroundColor: colors.lime },
});
