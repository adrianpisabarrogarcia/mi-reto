import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Illustration } from '@/components/illustration';
import { ProgressBar } from '@/components/progress-bar';
import { Welcome } from '@/components/welcome';
import { SectionForm } from '@/components/form/section-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WeekPreview } from '@/components/week-preview';
import { Spacing } from '@/constants/theme';
import { startingStage } from '@/lib/plan';
import { useProfile } from '@/lib/profile-store';
import { sectionError, sectionIds } from '@/lib/sections';
import { clearDraft, loadDraft, storeDraft, type OnboardingDraft } from '@/lib/storage';
import { strings } from '@/lib/strings';

export default function Onboarding() {
  const { saveProfile } = useProfile();
  const [{ profile: draft, step }, setState] = useState(loadDraft);
  const [saveFailed, setSaveFailed] = useState(false);
  const [welcome, setWelcome] = useState(step === 0);

  // Tras las secciones hay un último paso: el resumen de la semana.
  const total = sectionIds.length + 1;
  const id = step < sectionIds.length ? sectionIds[step] : null;
  const isLast = id === null;
  const invalid = id ? sectionError(id, draft) : null;
  const error = invalid ?? (saveFailed ? strings.errors.save : null);

  // Cada cambio se guarda para poder continuar si se cierra la app.
  const update = (changes: Partial<OnboardingDraft>) => {
    const next = { profile: draft, step, ...changes };
    setState(next);
    try {
      storeDraft(next);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  };

  const next = () => {
    if (!isLast) return update({ step: step + 1 });
    try {
      saveProfile(draft);
      clearDraft();
    } catch {
      setSaveFailed(true);
    }
  };

  if (welcome) return <Welcome onStart={() => setWelcome(false)} />;

  return (
    // La key reinicia el scroll y la animación al cambiar de paso.
    <Screen
      key={step}
      header={
        <View style={styles.header}>
          <ProgressBar ratio={(step + 1) / total} from={step / total} />
        </View>
      }
      eyebrow={strings.common.step(step + 1, total)}
      title={id ? strings.sections[id].title : strings.plan.summaryTitle}
      help={id ? strings.sections[id].help : strings.plan.summaryHelp}
      footer={
        <View style={styles.footer}>
          {error && <ThemedText type="small" accessibilityLiveRegion="polite">{error}</ThemedText>}
          <View style={styles.buttons}>
            {step > 0 && <Button secondary label={strings.common.back} onPress={() => update({ step: step - 1 })} />}
            <Button label={isLast ? strings.common.finish : strings.common.next} disabled={invalid !== null} onPress={next} />
          </View>
        </View>
      }>
      <Animated.View entering={FadeInRight.duration(250)} style={styles.body}>
        {id ? (
          <>
            <Illustration scene={id} />
            <SectionForm id={id} profile={draft} onChange={(profile) => update({ profile })} />
          </>
        ) : (
          <>
            <Illustration scene="summary" />
            <WeekPreview profile={draft} stage={startingStage(draft)} />
          </>
        )}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.four, paddingTop: Spacing.three },
  body: { gap: Spacing.four },
  footer: { padding: Spacing.three, gap: Spacing.two },
  buttons: { flexDirection: 'row', gap: Spacing.three },
});
