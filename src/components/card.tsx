import { View, type ViewProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Card({ style, ...rest }: ViewProps) {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[{ backgroundColor: theme.backgroundElement, borderRadius: 22, padding: Spacing.three, gap: Spacing.two }, style]}
    />
  );
}
