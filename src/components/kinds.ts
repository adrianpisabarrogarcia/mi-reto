import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import type { Activity } from '@/lib/profile';
import type { Kind, PlanItem } from '@/lib/plan';
import type { SectionId } from '@/lib/sections';
import { strings } from '@/lib/strings';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const kindIcons: Record<Kind, IconName> = {
  wake: 'sunny',
  weight: 'scale-outline',
  task: 'checkbox-outline',
  work: 'briefcase',
  partner: 'heart',
  meal: 'restaurant',
  sport: 'walk',
  chore: 'home',
  bed: 'moon',
};

const activityIcons: Record<Activity, IconName> = {
  walk: 'walk',
  strength: 'barbell',
  bike: 'bicycle',
  swim: 'water',
  dance: 'musical-notes',
  run: 'fitness',
  gym: 'barbell',
  padel: 'tennisball',
  football: 'football',
  yoga: 'body',
};

export const sectionIcons: Record<SectionId, IconName> = {
  sleep: 'sunny',
  work: 'briefcase',
  chores: 'home',
  partner: 'heart',
  sport: 'barbell',
  meals: 'restaurant',
  weekend: 'calendar',
};

export const itemIcon = (item: PlanItem) => (item.activity ? activityIcons[item.activity] : kindIcons[item.kind]);

export const itemTitle = (item: PlanItem) =>
  item.activity ? strings.activities[item.activity] : (item.name ?? strings.kinds[item.kind]);
