import { useFocusEffect } from 'expo-router';
import { Children, isValidElement, useCallback } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

type Props = {
  title: string;
  help?: string;
  eyebrow?: string;
  footer?: React.ReactNode;
  header?: React.ReactNode;
  /** Capa por encima de la pantalla, como el confeti. */
  overlay?: React.ReactNode;
  edges?: Edge[];
  children?: React.ReactNode;
};

export function Screen({ title, help, eyebrow, footer, header, overlay, edges = ['top', 'bottom'], children }: Props) {
  // Cada vez que se vuelve a la pantalla, por ejemplo al cambiar de pestaña, el contenido entra.
  const shown = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      shown.set(0);
      shown.set(withTiming(1, { duration: 350 }));
    }, [shown]),
  );
  const focusStyle = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * 18 }],
  }));

  return (
    <ThemedView style={styles.fill}>
      <SafeAreaView style={styles.safe} edges={edges}>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          {header}
          <Animated.View style={[styles.fill, focusStyle]}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {eyebrow && <ThemedText type="small" themeColor="textSecondary">{eyebrow}</ThemedText>}
            <ThemedText type="subtitle" accessibilityRole="header">{title}</ThemedText>
            {help && <ThemedText themeColor="textSecondary">{help}</ThemedText>}
            {Children.toArray(children).map((child, index) => (
              // Cada bloque entra un poco después del anterior.
              <Animated.View
                key={isValidElement(child) ? child.key : index}
                entering={FadeInDown.delay(Math.min(index, 6) * 60).duration(350)}
                style={styles.block}>
                {child}
              </Animated.View>
            ))}
          </ScrollView>
          </Animated.View>
          {footer}
        </KeyboardAvoidingView>
      </SafeAreaView>
      {overlay}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  block: { gap: Spacing.four },
  safe: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  content: { padding: Spacing.four, gap: Spacing.four },
});
