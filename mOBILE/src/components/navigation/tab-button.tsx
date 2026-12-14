import { forwardRef, type ComponentRef } from 'react';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { DesignIcon, type DesignIconName } from '@/components/ui/design-icon';
import { colors, layout, space } from '@/theme/tokens';

type Props = Omit<TabTriggerSlotProps, 'ref'> & { label: string; icon: DesignIconName };

export const TabButton = forwardRef<ComponentRef<typeof Pressable>, Props>(function TabButton(
  { label, icon, isFocused, style, ...props }, ref,
) {
  const color = isFocused ? colors.lime : colors.fog;
  return (
    <Pressable
      {...props}
      ref={ref}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      aria-selected={Boolean(isFocused)}
      style={(state) => [typeof style === 'function' ? style(state) : style, styles.button, state.pressed && styles.pressed]}
    >
      <DesignIcon name={icon} tintColor={color} />
      <AppText variant="caption" color={color} style={styles.label}>{label}</AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: { flex: 1, flexDirection: 'column', minHeight: layout.minimumTouchTarget, alignItems: 'center', gap: space.xs },
  label: { textAlign: 'center' },
  pressed: { opacity: 0.72 },
});
