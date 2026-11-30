import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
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
  edges?: Edge[];
  children?: React.ReactNode;
};

export function Screen({ title, help, eyebrow, footer, header, edges = ['top', 'bottom'], children }: Props) {
  return (
    <ThemedView style={styles.fill}>
      <SafeAreaView style={styles.safe} edges={edges}>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          {header}
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {eyebrow && <ThemedText type="small" themeColor="textSecondary">{eyebrow}</ThemedText>}
            <ThemedText type="subtitle" accessibilityRole="header">{title}</ThemedText>
            {help && <ThemedText themeColor="textSecondary">{help}</ThemedText>}
            {children}
          </ScrollView>
          {footer}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  safe: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  content: { padding: Spacing.four, gap: Spacing.four },
});
