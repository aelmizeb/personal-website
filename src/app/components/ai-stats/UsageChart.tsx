'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDay, type UsageWeek } from '@/utils/aiStats';
import { useTranslation } from 'react-i18next';

const TICKS = [100, 75, 50, 25, 0];

export default function UsageChart({ weeks, lang }: { weeks: UsageWeek[]; lang: string }) {
  const { t } = useTranslation();
  const [active, setActive] = useState<number | null>(null);

  const last = weeks.length - 1;
  const x = (index: number) => (index / last) * 100;
  const percent = (value: number) =>
    t('aiStats.percent', { value: value.toFixed(1).replace('.', lang === 'fr' ? ',' : '.') });
  const closed = (week: UsageWeek) => 100 - week.open;

  // The plot is a 100 x 100 box stretched to its container; text stays in HTML
  // so that it keeps its size on every screen.
  const line = weeks.map((week, i) => `${x(i)},${100 - week.open}`).join(' ');

  // One label every quarter of the period, none too close to the right edge.
  const labels = [0, 1, 2, 3].map((n) => Math.round((n * last) / 4)).concat(last);

  const series = [
    { key: 'closedModels', color: 'bg-usage-closed', value: closed },
    { key: 'openModels', color: 'bg-usage-open', value: (week: UsageWeek) => week.open },
  ];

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

  const current = active === null ? null : weeks[active];

  return (
    <div className="surface-card rounded-xl p-4 text-sm sm:p-6 dark:bg-dark/50">
      <ul className="m-0! mb-4! flex list-none! flex-wrap gap-x-6 gap-y-1 p-0!">
        {series.map(({ key, color, value }) => (
          <li key={key} className="m-0! flex items-center gap-2">
            <span className={`h-3 w-3 rounded-sm ${color}`} aria-hidden="true" />
            {t(`aiStats.${key}`)}
            <strong>{percent(value(weeks[last]))}</strong>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <div className="relative w-11 shrink-0 text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
          {TICKS.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2 leading-none" style={{ top: `${100 - tick}%` }}>
              {t('aiStats.percent', { value: tick })}
            </span>
          ))}
        </div>

        <div
          className="relative h-64 flex-1 touch-pan-y sm:h-72"
          role="group"
          tabIndex={0}
          aria-label={t('aiStats.chartLabel', {
            first: percent(weeks[0].open),
            firstDate: formatDay(weeks[0].week, lang),
            last: percent(weeks[last].open),
            lastDate: formatDay(weeks[last].week, lang),
          })}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((value) => value ?? last)}
          onBlur={() => setActive(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full rounded-sm" aria-hidden="true">
            <polygon points={`0,0 ${line} 100,0`} className="fill-usage-closed" />
            <polygon points={`0,100 ${line} 100,100`} className="fill-usage-open" />
            <polyline
              points={line}
              fill="none"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="stroke-surface dark:stroke-gray-900"
            />
            {[25, 50, 75].map((y) => (
              <line
                key={y}
                x1="0" x2="100" y1={y} y2={y}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="stroke-white/30"
              />
            ))}
          </svg>

          {current && active !== null && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-gray-900 dark:bg-white"
                style={{ left: `${x(active)}%` }}
              />
              <div
                className="pointer-events-none absolute top-3 z-10 w-max max-w-56 rounded-lg bg-white p-3 text-xs text-gray-900 shadow-lg dark:bg-gray-900 dark:text-white"
                style={active > last / 2 ? { right: `calc(${100 - x(active)}% + 10px)` } : { left: `calc(${x(active)}% + 10px)` }}
                role="status"
              >
                <div className="mb-1 text-gray-500 dark:text-gray-400">
                  {t('aiStats.weekEnding', { date: formatDay(current.week, lang, 'short') })}
                </div>
                {series.map(({ key, color, value }) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className={`h-0.5 w-3 ${color}`} aria-hidden="true" />
                    <strong className="tabular-nums">{percent(value(current))}</strong>
                    {t(`aiStats.${key}`)}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative mt-2 ml-13 h-4 text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
        {labels.map((index, i) => (
          <span
            key={index}
            className={`absolute whitespace-nowrap ${i === 0 ? '' : i === labels.length - 1 ? '-translate-x-full' : '-translate-x-1/2'} ${i % 2 ? 'hidden sm:inline' : ''}`}
            style={{ left: `${x(index)}%` }}
          >
            {new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' })
              .format(new Date(`${weeks[index].week}T00:00:00Z`))}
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
                {series.map(({ key }) => (
                  <th key={key} scope="col" className="text-right!">{t(`aiStats.${key}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...weeks].reverse().map((week) => (
                <tr key={week.week}>
                  <td>{formatDay(week.week, lang)}</td>
                  {series.map(({ key, value }) => (
                    <td key={key} className="text-right! tabular-nums">{percent(value(week))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
