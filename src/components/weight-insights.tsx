import { useState } from 'react';
import { View } from 'react-native';

import { Card } from '@/components/card';
import { Chips } from '@/components/form/controls';
import { longDate } from '@/components/form/date-field';
import { ThemedText } from '@/components/themed-text';
import { WeightChart } from '@/components/weight-chart';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { strings } from '@/lib/strings';
import { formatChange, formatKg, weekAverage, type WeightEntry } from '@/lib/weight';
import {
  estimatedDate,
  inRange,
  losingTooFast,
  monthlyAverages,
  movingAverage,
  ranges,
  streak,
  summarize,
  trendPerWeek,
  type Range,
} from '@/lib/weight-stats';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flexGrow: 1, flexBasis: '45%', gap: Spacing.one }}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <ThemedText style={{ fontSize: 24, lineHeight: 30, fontWeight: 700 }}>{value}</ThemedText>
    </Card>
  );
}

type Props = { list: WeightEntry[]; today: string; target?: number };

/** Cifras, gráfico, tendencia y medias por mes. Necesita al menos un registro. */
export function WeightInsights({ list, today, target }: Props) {
  const theme = useTheme();
  const [range, setRange] = useState<Range>('month');
  const texts = strings.weight;
  const latest = list.at(-1)!;
  const shown = inRange(list, today, range);
  const summary = summarize(shown);
  const week = weekAverage(Object.fromEntries(list.map((e) => [e.date, e.kg])), latest.date)!;
  // La tendencia mira los últimos 90 días para no arrastrar etapas antiguas.
  const trend = trendPerWeek(inRange(list, today, 'quarter'));
  const estimate = target === undefined ? null : estimatedDate(latest.kg, target, trend, today);
  const months = monthlyAverages(list);
  const kg = (value: number) => `${formatKg(value)} kg`;

  return (
    <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
        <Stat label={texts.stats.latest} value={kg(latest.kg)} />
        <Stat label={texts.stats.week} value={kg(week)} />
        <Stat label={texts.stats.total} value={`${formatChange(latest.kg - list[0].kg)} kg`} />
        <Stat label={texts.stats.streak} value={texts.days(streak(list, today))} />
      </View>

      <Chips<Range>
        options={(Object.keys(ranges) as Range[]).map((value) => ({ value, label: texts.ranges[value] }))}
        isSelected={(value) => value === range}
        onPress={setRange}
      />

      <Card>
        {summary ? (
          <>
            <WeightChart key={range} list={shown} average={movingAverage(list, shown)} target={target} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
              <ThemedText type="small" style={{ color: theme.accent }}>● {texts.legend.weight}</ThemedText>
              <ThemedText type="small">━ <ThemedText type="small" style={{ color: '#D98A1F' }}>{texts.legend.average}</ThemedText></ThemedText>
              {target !== undefined && <ThemedText type="small" style={{ color: '#D2604F' }}>┅ {texts.legend.goal}</ThemedText>}
            </View>
            <ThemedText type="small">
              {texts.rangeSummary(kg(summary.min), kg(summary.max), kg(summary.average), `${formatChange(summary.change)} kg`, summary.count)}
            </ThemedText>
          </>
        ) : (
          <ThemedText themeColor="textSecondary">{texts.emptyRange}</ThemedText>
        )}
      </Card>

      <Card>
        <ThemedText type="smallBold">{texts.trendTitle}</ThemedText>
        <ThemedText type="small">
          {trend === null ? texts.trendPending : texts.trend(formatChange(trend))}
        </ThemedText>
        {losingTooFast(trend) && <ThemedText type="small">⚠️ {texts.tooFast}</ThemedText>}
        {estimate && <ThemedText type="small">{texts.estimate(longDate(estimate))}</ThemedText>}
        <ThemedText type="small" themeColor="textSecondary">{texts.chartHelp}</ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold">{texts.monthsTitle}</ThemedText>
        {months.map((m) => (
          <View key={m.month} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <ThemedText type="small">
              {strings.months[Number(m.month.slice(5)) - 1]} {m.month.slice(0, 4)} · {texts.records(m.count)}
            </ThemedText>
            <ThemedText type="smallBold">{kg(m.average)}</ThemedText>
          </View>
        ))}
      </Card>
    </>
  );
}
