import * as Device from 'expo-device';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import GeminiNano, { type DownloadEvent, type NanoStatus } from '../../modules/gemini-nano';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { Chip, Input } from '@/components/form/controls';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { formatBytes, percent } from '@/lib/bytes';
import { buildPrompt, mentionedAvoided, parseResponse, type DayRequest } from '@/lib/ai-menu';
import { setDish, type Menu } from '@/lib/menu';
import { loadCriteria, storeCriteria } from '@/lib/storage';
import { strings } from '@/lib/strings';

type Proposal = { date: string; dayName: string; mealId: string; mealName: string; dish: string };

type Props = {
  /** Días con huecos que se quieren rellenar. */
  requests: DayRequest[];
  menu: Menu;
  avoid: string;
  onAccept: (menu: Menu) => void;
};

export function AiMenu({ requests: allRequests, menu, avoid, onAccept }: Props) {
  const theme = useTheme();
  const texts = strings.ai;
  // Qué comidas proponer. null = todas las que tienen hueco.
  const [chosen, setChosen] = useState<string[] | null>(null);
  const mealOptions = [...new Map(allRequests.flatMap((r) => r.meals).map((m) => [m.id, m])).values()];
  const selected = chosen ?? mealOptions.map((m) => m.id);
  const requests = allRequests
    .map((r) => ({ ...r, meals: r.meals.filter((m) => selected.includes(m.id)) }))
    .filter((r) => r.meals.length > 0);
  const [status, setStatus] = useState<NanoStatus | 'checking' | 'unsupported'>(
    GeminiNano ? 'checking' : 'unsupported',
  );
  const [criteria, setCriteria] = useState(loadCriteria);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [working, setWorking] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const cancelled = useRef(false);
  const [progress, setProgress] = useState<{ downloaded: number; total?: number } | null>(null);
  const total = useRef<number | undefined>(undefined);
  // Diagnóstico: cuántos avisos de la descarga han llegado y cuándo fue el último.
  const [events, setEvents] = useState({ count: 0, state: '', at: 0 });
  const [now, setNow] = useState(() => Date.now());

  // Avisos de la descarga del modelo.
  useEffect(() => {
    const subscription = GeminiNano?.addListener('onDownload', (event: DownloadEvent) => {
      setEvents((e) => ({ count: e.count + 1, state: event.state, at: Date.now() }));
      if (event.state === 'started') total.current = event.total;
      if (event.state === 'completed') return setProgress(null);
      setProgress((previous) => ({
        downloaded: event.downloaded ?? previous?.downloaded ?? 0,
        total: total.current,
      }));
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    cancelled.current = false;
    GeminiNano?.getStatus().then(
      (current) => {
        setStatus(current);
        // Si el modelo ya se estaba descargando, nos enganchamos para ver cómo va.
        if (current === 'downloading') void download();
      },
      (error) => {
        setStatus('unavailable');
        setMessage(String(error));
      },
    );
    return () => {
      cancelled.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mientras se descarga: reloj para el diagnóstico y comprobación del estado, por si no llegan avisos.
  useEffect(() => {
    if (!working || status !== 'downloading') return;
    const timer = setInterval(() => {
      setNow(Date.now());
      void GeminiNano?.getStatus().then((current) => {
        if (current === 'available') {
          setStatus('available');
          setProgress(null);
          setWorking(null);
        }
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [working, status]);

  async function download() {
    setMessage(null);
    setProgress(null);
    setStatus('downloading');
    setWorking(texts.downloading);
    try {
      await GeminiNano!.download();
      setStatus(await GeminiNano!.getStatus());
    } catch (error) {
      setMessage(texts.failed(String(error)));
      setStatus(await GeminiNano!.getStatus().catch(() => 'unavailable' as const));
    }
    setProgress(null);
    setWorking(null);
  }

  const propose = async () => {
    cancelled.current = false;
    setMessage(null);
    setProposals([]);
    const found: Proposal[] = [];
    // Platos ya escritos y propuestos, para pedir que no se repitan.
    const used = requests.flatMap((r) => Object.values(menu[r.date] ?? {}));
    let skipped = 0;
    try {
      for (const request of requests) {
        if (cancelled.current) break;
        setWorking(texts.thinking(request.dayName));
        const answer = await GeminiNano!.generate(buildPrompt(request, criteria, avoid, used));
        const dishes = parseResponse(answer, request.meals);
        for (const meal of request.meals) {
          const dish = dishes[meal.id];
          if (!dish || mentionedAvoided(dish, avoid).length) {
            skipped++;
            continue;
          }
          used.push(dish);
          found.push({ date: request.date, dayName: request.dayName, mealId: meal.id, mealName: meal.name, dish });
        }
        setProposals([...found]);
      }
      if (skipped) setMessage(texts.skipped(skipped));
    } catch (error) {
      setMessage(texts.failed(String(error)));
    }
    setWorking(null);
  };

  const accept = () => {
    // Solo se rellenan huecos: lo escrito mientras tanto no se pisa.
    onAccept(
      proposals.reduce(
        (next, p) => (next[p.date]?.[p.mealId] ? next : setDish(next, p.date, p.mealId, p.dish)),
        menu,
      ),
    );
    setProposals([]);
    setMessage(null);
  };

  return (
    <Card>
      <ThemedText
        type="smallBold"
        onLongPress={() => {
          setStatus('downloading');
          setWorking(texts.downloading);
          setProgress(null);
          GeminiNano?.simulateDownload().finally(() => {
            setWorking(null);
            setProgress(null);
            setStatus('unavailable');
          });
        }}>
        {texts.title}
      </ThemedText>
      {status !== 'available' && (
        <ThemedText type="small" themeColor="textSecondary">{texts.status[status]}</ThemedText>
      )}
      {(status === 'unavailable' || status === 'checking') && (
        <ThemedText type="small" themeColor="textSecondary">
          {texts.device(Device.modelName ?? '?', Device.osVersion ?? '?')}
        </ThemedText>
      )}
      {status === 'downloadable' && !working && (
        <View style={{ flexDirection: 'row' }}>
          <Button label={texts.download} onPress={download} />
        </View>
      )}
      {status === 'available' && (
        <>
          <Input
            placeholder={texts.placeholder}
            value={criteria}
            multiline
            maxLength={500}
            onChangeText={(text) => {
              setCriteria(text);
              storeCriteria(text);
            }}
          />
          <ThemedText type="small" themeColor="textSecondary">{texts.warning}</ThemedText>
          {mealOptions.length > 1 && (
            <>
              <ThemedText type="smallBold">{texts.which}</ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {mealOptions.map((meal) => (
                  <Chip
                    key={meal.id}
                    label={meal.name}
                    selected={selected.includes(meal.id)}
                    onPress={() => setChosen(selected.includes(meal.id) ? selected.filter((id) => id !== meal.id) : [...selected, meal.id])}
                  />
                ))}
              </View>
            </>
          )}
          {requests.length === 0 && <ThemedText type="small">{allRequests.length === 0 ? texts.nothing : texts.noneSelected}</ThemedText>}
          {!working && (
            <View style={{ flexDirection: 'row' }}>
              <Button
                label={proposals.length ? texts.again : texts.propose}
                disabled={requests.length === 0}
                onPress={propose}
              />
            </View>
          )}
        </>
      )}
      {working && progress && (
        <>
          <ProgressBar ratio={(percent(progress.downloaded, progress.total) ?? 0) / 100} />
          <ThemedText type="small" accessibilityLiveRegion="polite">
            {texts.progress(formatBytes(progress.downloaded), progress.total ? formatBytes(progress.total) : null, percent(progress.downloaded, progress.total))}
          </ThemedText>
        </>
      )}
      {working && !progress && (
        <>
          <ActivityIndicator color={theme.accent} />
          <ThemedText type="small" themeColor="textSecondary">{texts.noProgress}</ThemedText>
          <ThemedText type="small" accessibilityLiveRegion="polite">{working}</ThemedText>
          {status === 'available' && (
            <View style={{ flexDirection: 'row' }}>
              <Button secondary label={texts.stop} onPress={() => (cancelled.current = true)} />
            </View>
          )}
        </>
      )}
      {working && status === 'downloading' && (
        <ThemedText type="small" themeColor="textSecondary">
          {texts.diagnostic(events.count, events.state, events.at ? Math.max(0, Math.round((now - events.at) / 1000)) : null)}
        </ThemedText>
      )}
      {message && <ThemedText type="small">{message}</ThemedText>}
      {proposals.map((p) => (
        <ThemedText key={`${p.date}:${p.mealId}`} type="small">
          {p.dayName} · {p.mealName}: {p.dish}
        </ThemedText>
      ))}
      {!working && proposals.length > 0 && (
        <>
          <View style={{ flexDirection: 'row' }}>
            <Button label={texts.accept} onPress={accept} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Button secondary label={texts.discard} onPress={() => setProposals([])} />
          </View>
        </>
      )}
    </Card>
  );
}
