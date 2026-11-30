import type { PlanItem } from './plan';
import { strings } from './strings';
import { formatKg } from './weight';

export const withWeightDetail = (items: PlanItem[], kg: number | undefined): PlanItem[] =>
  items.map((item) =>
    item.kind === 'weight'
      ? { ...item, dish: kg === undefined ? strings.weight.pending : `${formatKg(kg)} kg` }
      : item,
  );
