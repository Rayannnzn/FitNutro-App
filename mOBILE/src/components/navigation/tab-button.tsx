import { forwardRef, type ComponentRef } from 'react';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import {
  DesignIcon,
  type DesignIconName,
} from '@/components/ui/design-icon';

import {
  colors,
  layout,
  radius,
  space,
} from '@/theme/tokens';

type Props = Omit<TabTriggerSlotProps, 'ref'> & {
  label: string;
  icon: DesignIconName;
};

export const TabButton = forwardRef<
  ComponentRef<typeof Pressable>,
  Props
>(function TabButton(
  {
    label,
    icon,
    isFocused,
    style,
    ...props
  },
  ref,
) {
  const selected = Boolean(isFocused);

  const color = selected
    ? colors.lime
    : colors.fog;

  return (
    <Pressable
      {...props}
      ref={ref}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      aria-selected={selected}
      style={(state) => [
        typeof style === 'function'
          ? style(state)
          : style,
        styles.button,
        state.pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.indicator,
          selected && styles.activeIndicator,
        ]}
      />

      <DesignIcon
        name={icon}
        tintColor={color}
      />

      <AppText
        variant="caption"
        color={color}
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    minHeight: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },

  indicator: {
    width: 24,
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },

  activeIndicator: {
    backgroundColor: colors.lime,
  },

  label: {
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.72,
  },
});