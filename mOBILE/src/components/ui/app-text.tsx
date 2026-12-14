import { Text, type TextProps } from 'react-native';

import { colors, typography } from '@/theme/tokens';

type Props = TextProps & { variant?: keyof typeof typography; color?: string };

export function AppText({ variant = 'small', color = colors.paper, style, ...props }: Props) {
  return <Text {...props} style={[typography[variant], { color, includeFontPadding: false }, style]} />;
}
