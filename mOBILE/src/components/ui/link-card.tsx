import { Link, type Href } from "expo-router";
import { useState, type PropsWithChildren } from "react";
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, layout, radius, space } from "@/theme/tokens";

type Props = PropsWithChildren<{
  href: Href;
  label: string;
  style?: StyleProp<ViewStyle>;
}>;

export function LinkCard({ href, label, children, style }: Props) {
  const [pressed, setPressed] = useState(false);

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={StyleSheet.flatten([
          styles.card,
          style,
          pressed && styles.pressed,
        ])}
      >
        {children}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.md,
    minHeight: layout.minimumTouchTarget,
  },

  pressed: {
    opacity: 0.72,
  },
});
