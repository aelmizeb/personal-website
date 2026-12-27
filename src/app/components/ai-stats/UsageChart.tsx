'use client'

import { formatDay, type UsageWeek } from '@/utils/aiStats';
import { useTranslation } from 'react-i18next';
import WeeklyChart from './WeeklyChart';

export default function UsageChart({ weeks, lang }: { weeks: UsageWeek[]; lang: string }) {
  const { t } = useTranslation();
  const first = weeks[0];
  const last = weeks[weeks.length - 1];
  const percent = (value: number) =>
    t('aiStats.percent', { value: value.toFixed(1).replace('.', lang === 'fr' ? ',' : '.') });

  return (
    <WeeklyChart
      kind="shares"
      weeks={weeks.map(({ week }) => week)}
      series={[
        { label: t('aiStats.closedModels'), color: 'closed', values: weeks.map(({ open }) => 100 - open) },
        { label: t('aiStats.openModels'), color: 'open', values: weeks.map(({ open }) => open) },
      ]}
      ticks={[0, 25, 50, 75, 100]}
      format={percent}
      formatTick={(value) => t('aiStats.percent', { value })}
      label={t('aiStats.usageLabel', {
        first: percent(first.open),
        firstDate: formatDay(first.week, lang),
        last: percent(last.open),
        lastDate: formatDay(last.week, lang),
      })}
      lang={lang}
    />
  );
}
