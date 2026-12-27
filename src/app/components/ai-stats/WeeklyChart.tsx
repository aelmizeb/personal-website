'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDay } from '@/utils/aiStats';
import { useTranslation } from 'react-i18next';

// Tailwind only generates the class names it finds written in full.
const COLORS = {
  closed: { bg: 'bg-usage-closed', fill: 'fill-usage-closed', stroke: 'stroke-usage-closed' },
  open: { bg: 'bg-usage-open', fill: 'fill-usage-open', stroke: 'stroke-usage-open' },
  ddr5: { bg: 'bg-ram-ddr5', fill: 'fill-ram-ddr5', stroke: 'stroke-ram-ddr5' },
  ddr4: { bg: 'bg-ram-ddr4', fill: 'fill-ram-ddr4', stroke: 'stroke-ram-ddr4' },
};

export type Series = { label: string; color: keyof typeof COLORS; values: number[] };

export default function WeeklyChart({ kind, weeks, series, ticks, format, formatTick = format, label, lang }: {
  // "shares": two series that add up to the top of the scale, drawn as areas.
  kind: 'lines' | 'shares';
  weeks: string[];
  series: Series[];
  ticks: number[]; // from 0 to the top of the scale
  format: (value: number) => string;
  formatTick?: (value: number) => string;
  label: string;
  lang: string;
}) {
  const { t } = useTranslation();
  const [active, setActive] = useState<number | null>(null);

  const last = weeks.length - 1;
  const max = ticks[ticks.length - 1];

  // The plot is a 100 x 100 box stretched to its container; text stays in HTML
  // so that it keeps its size on every screen.
  const x = (index: number) => (index / last) * 100;
  const y = (value: number) => 100 - (value / max) * 100;
  const points = (values: number[]) => values.map((value, i) => `${x(i)},${y(value)}`).join(' ');

  // One date every quarter of the period.
  const dates = [0, 1, 2, 3].map((n) => Math.round((n * last) / 4)).concat(last);

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.round(Math.min(1, Math.max(0, ratio)) * last));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((current) => Math.min(last, Math.max(0, (current ?? last) + step)));
  };

  return (
    <div className="surface-card rounded-xl p-4 text-sm sm:p-6 dark:bg-dark/50">
      <ul className="m-0! mb-4! flex list-none! flex-wrap gap-x-6 gap-y-1 p-0!">
        {series.map(({ label: name, color, values }) => (
          <li key={name} className="m-0! flex items-center gap-2">
            <span className={`w-3 rounded-sm ${kind === 'lines' ? 'h-1' : 'h-3'} ${COLORS[color].bg}`} aria-hidden="true" />
            {name}
            <strong>{format(values[last])}</strong>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <div className="relative w-11 shrink-0 text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 -translate-y-1/2 leading-none whitespace-nowrap"
              style={{ top: `${y(tick)}%` }}
            >
              {formatTick(tick)}
            </span>
          ))}
        </div>

        <div
          className="relative h-64 flex-1 touch-pan-y sm:h-72"
          role="group"
          tabIndex={0}
          aria-label={`${label} ${t('aiStats.chartKeys')}`}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((value) => value ?? last)}
          onBlur={() => setActive(null)}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={`h-full w-full ${kind === 'shares' ? 'rounded-sm' : 'overflow-visible'}`}
            aria-hidden="true"
          >
            {kind === 'shares' && (
              <>
                <rect width="100" height="100" className={COLORS[series[0].color].fill} />
                <polygon points={`0,100 ${points(series[1].values)} 100,100`} className={COLORS[series[1].color].fill} />
                <polyline
                  points={points(series[1].values)}
                  fill="none"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-surface dark:stroke-gray-900"
                />
              </>
            )}
            {ticks.slice(kind === 'shares' ? 1 : 0, kind === 'shares' ? -1 : undefined).map((tick) => (
              <line
                key={tick}
                x1="0" x2="100" y1={y(tick)} y2={y(tick)}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className={kind === 'shares' ? 'stroke-white/30' : 'stroke-gray-200 dark:stroke-gray-700'}
              />
            ))}
            {kind === 'lines' && series.map(({ label: name, color, values }) => (
              <polyline
                key={name}
                points={points(values)}
                fill="none"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className={COLORS[color].stroke}
              />
            ))}
          </svg>

          {active !== null && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-gray-900 dark:bg-white"
                style={{ left: `${x(active)}%` }}
              />
              {kind === 'lines' && series.map(({ label: name, color, values }) => (
                <span
                  key={name}
                  className={`pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface dark:ring-gray-900 ${COLORS[color].bg}`}
                  style={{ left: `${x(active)}%`, top: `${y(values[active])}%` }}
                />
              ))}
              <div
                className="pointer-events-none absolute top-3 z-10 w-max max-w-56 rounded-lg bg-white p-3 text-xs text-gray-900 shadow-lg dark:bg-gray-900 dark:text-white"
                style={active > last / 2 ? { right: `calc(${100 - x(active)}% + 10px)` } : { left: `calc(${x(active)}% + 10px)` }}
                role="status"
              >
                <div className="mb-1 text-gray-500 dark:text-gray-400">
                  {t('aiStats.weekEnding', { date: formatDay(weeks[active], lang, 'short') })}
                </div>
                {series.map(({ label: name, color, values }) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className={`h-0.5 w-3 ${COLORS[color].bg}`} aria-hidden="true" />
                    <strong className="tabular-nums">{format(values[active])}</strong>
                    {name}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative mt-2 ml-13 h-4 text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
        {dates.map((index, i) => (
          <span
            key={index}
            className={`absolute whitespace-nowrap ${i === 0 ? '' : i === dates.length - 1 ? '-translate-x-full' : '-translate-x-1/2'} ${i % 2 ? 'hidden sm:inline' : ''}`}
            style={{ left: `${x(index)}%` }}
          >
            {new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' })
              .format(new Date(`${weeks[index]}T00:00:00Z`))}
          </span>
        ))}
      </div>

      <details className="mt-5">
        <summary className="cursor-pointer font-semibold">{t('aiStats.showTable')}</summary>
        <div className="mt-3 max-h-72 overflow-y-auto">
          <table className="m-0! table!">
            <thead>
              <tr>
                <th scope="col">{t('aiStats.weekEnding', { date: '' })}</th>
                {series.map(({ label: name }) => (
                  <th key={name} scope="col" className="text-right!">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, i) => (
                <tr key={week}>
                  <td>{formatDay(week, lang)}</td>
                  {series.map(({ label: name, values }) => (
                    <td key={name} className="text-right! tabular-nums">{format(values[i])}</td>
                  ))}
                </tr>
              )).reverse()}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
