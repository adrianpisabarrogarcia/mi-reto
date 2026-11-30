import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { SectionForm } from '@/components/form/section-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useProfile } from '@/lib/profile-store';
import { isSectionId, sectionError } from '@/lib/sections';
import { strings } from '@/lib/strings';

export default function EditSection() {
  const { section } = useLocalSearchParams();
  const { profile, saveProfile } = useProfile();
  const [draft, setDraft] = useState(profile);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!isSectionId(section) || !draft) return <Redirect href="/" />;

  const invalid = sectionError(section, draft);
  const error = invalid ?? (saveFailed ? strings.errors.save : null);

  const save = () => {
    try {
      saveProfile(draft);
      router.back();
    } catch {
      setSaveFailed(true);
    }
  };

  return (
    <Screen
      edges={['bottom']}
      title={strings.sections[section].title}
      help={strings.sections[section].help}
      footer={
        <View style={{ padding: Spacing.three, gap: Spacing.two }}>
          {error && <ThemedText type="small" accessibilityLiveRegion="polite">{error}</ThemedText>}
          <View style={{ flexDirection: 'row' }}>
            <Button label={strings.common.save} disabled={invalid !== null} onPress={save} />
          </View>
        </View>
      }>
      <SectionForm id={section} profile={draft} onChange={setDraft} />
    </Screen>
  );
}
