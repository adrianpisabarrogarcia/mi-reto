import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { useDriveSync } from '@/lib/drive-sync';
import { strings } from '@/lib/strings';

const confirm = (title: string, body: string, action: () => void) =>
  Alert.alert(title, body, [
    { text: strings.drive.cancel, style: 'cancel' },
    { text: strings.drive.confirm, style: 'destructive', onPress: action },
  ]);

function Action(props: React.ComponentProps<typeof Button>) {
  return (
    <View style={{ flexDirection: 'row' }}>
      <Button {...props} />
    </View>
  );
}

export function DriveCard() {
  const drive = useDriveSync();
  const texts = strings.drive;
  const busy = drive.status === 'syncing';

  return (
    <Card>
      <ThemedText type="smallBold">{texts.title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
        {texts.status[drive.status]}
      </ThemedText>
      {drive.account && <ThemedText type="small">{drive.account}</ThemedText>}
      {drive.syncedAt && (
        <ThemedText type="small">{texts.last(new Date(drive.syncedAt).toLocaleString('es-ES'))}</ThemedText>
      )}
      {drive.error && <ThemedText type="small">{drive.error}</ThemedText>}

      {drive.status !== 'unavailable' && !drive.account && (
        <>
          <ThemedText type="small">{texts.help}</ThemedText>
          <Action label={texts.connect} onPress={drive.connect} />
        </>
      )}

      {drive.account && drive.status === 'conflict' && (
        <>
          <ThemedText type="small">{texts.conflict}</ThemedText>
          <Action label={texts.keepPhone} onPress={() => confirm(texts.keepPhone, texts.keepPhoneWarning, () => drive.resolve('phone'))} />
          <Action secondary label={texts.useDrive} onPress={() => confirm(texts.useDrive, texts.useDriveWarning, () => drive.resolve('drive'))} />
        </>
      )}

      {drive.account && (
        <>
          {drive.status === 'error' && <Action secondary label={texts.reconnect} onPress={drive.connect} />}
          <Action secondary label={texts.syncNow} disabled={busy} onPress={drive.syncNow} />
          <Action secondary label={texts.disconnect} disabled={busy} onPress={drive.disconnect} />
          <Action secondary label={texts.remove} disabled={busy} onPress={() => confirm(texts.remove, texts.removeWarning, drive.deleteCopy)} />
        </>
      )}
    </Card>
  );
}
