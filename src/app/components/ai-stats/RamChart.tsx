'use client'

import { formatDay, priceTicks, type RamWeek } from '@/utils/aiStats';
import { useTranslation } from 'react-i18next';
import WeeklyChart from './WeeklyChart';

export default function RamChart({ weeks, lang }: { weeks: RamWeek[]; lang: string }) {
  const { t } = useTranslation();
  const first = weeks[0];
  const last = weeks[weeks.length - 1];
  const dollars = (value: number) => t('aiStats.dollars', { value });

  return (
    <WeeklyChart
      kind="lines"
      weeks={weeks.map(({ week }) => week)}
      series={[
        { label: t('aiStats.ddr5'), color: 'ddr5', values: weeks.map(({ ddr5 }) => ddr5) },
        { label: t('aiStats.ddr4'), color: 'ddr4', values: weeks.map(({ ddr4 }) => ddr4) },
      ]}
      ticks={priceTicks(Math.max(...weeks.flatMap(({ ddr5, ddr4 }) => [ddr5, ddr4])))}
      format={dollars}
      label={t('aiStats.ramLabel', {
        firstDate: formatDay(first.week, lang),
        lastDate: formatDay(last.week, lang),
        firstDdr5: dollars(first.ddr5),
        lastDdr5: dollars(last.ddr5),
        firstDdr4: dollars(first.ddr4),
        lastDdr4: dollars(last.ddr4),
      })}
      lang={lang}
    />
  );
}
