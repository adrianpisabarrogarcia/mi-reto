import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Props = { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean };

export function Button({ label, onPress, disabled, secondary }: Props) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        { backgroundColor: secondary ? theme.accentSoft : theme.accent },
        disabled && styles.disabled,
      ]}>
      <ThemedText type="smallBold" style={{ color: secondary ? theme.text : theme.onAccent }}>{label}</ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { flexGrow: 1, minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  disabled: { opacity: 0.4 },
});
