'use client'

import { useState } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { formatDay, type AiStats } from '@/utils/aiStats';
import { Trans, useTranslation } from 'react-i18next';
import ModelRankings from './ModelRankings';
import RamChart from './RamChart';
import UsageChart from './UsageChart';

// The first one is shown by default.
const BOARDS = ['webdev', 'text'] as const;
type Board = typeof BOARDS[number];

const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

function UpdatedBadge({ date, lang }: { date: string; lang: string }) {
  const { t } = useTranslation();

  return (
    <p className="flex w-fit items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary dark:text-blue-300">
      <ArrowPathIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <time dateTime={date}>{t('aiStats.updated', { date: formatDay(date, lang) })}</time>
    </p>
  );
}

function BoardSwitch({ board, onChange }: { board: Board; onChange: (board: Board) => void }) {
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t('aiStats.boardLabel')}
      className="inline-flex rounded-lg bg-surface-muted p-1 text-sm font-semibold dark:bg-gray-800"
    >
      {BOARDS.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === board}
          onClick={() => onChange(value)}
          className={`rounded-md px-4 py-2 transition-colors ${
            value === board
              ? 'bg-primary text-white'
              : 'text-gray-700 hover:text-primary dark:text-gray-300 dark:hover:text-white'
          }`}
        >
          {t(`aiStats.boards.${value}`)}
        </button>
      ))}
    </div>
  );
}

function Source({ note, source, url, date }: { note: string; source: string; url: string; date: string }) {
  const { t } = useTranslation();

  return (
    <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
      {t(note)}{' '}
      <Trans
        t={t}
        i18nKey={source}
        values={{ date }}
        components={[
          <a key="source" href={url} target="_blank" rel="noopener noreferrer" />,
          <a key="license" href={LICENSE_URL} target="_blank" rel="noopener noreferrer" />,
        ]}
      />
    </p>
  );
}

export default function AiStatsSection({ stats, lang }: { stats: AiStats; lang: string }) {
  const { t } = useTranslation();
  const [board, setBoard] = useState<Board>(BOARDS[0]);
  const { usage, ram } = stats;
  const ranking = stats[board];

  return (
    <section className="article-content my-10">
      <h2>{t('aiStats.rankingsTitle')}</h2>
      <UpdatedBadge date={ranking.updatedAt} lang={lang} />
      <p>{t('aiStats.rankingsIntro')}</p>
      <BoardSwitch board={board} onChange={setBoard} />
      <ModelRankings ranking={ranking} />
      <Source
        note={`aiStats.rankingsNotes.${board}`}
        source="aiStats.rankingsSource"
        url="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset"
        date={formatDay(ranking.asOf, lang)}
      />

      <h2>{t('aiStats.usageTitle')}</h2>
      <UpdatedBadge date={usage.updatedAt} lang={lang} />
      <p>{t('aiStats.usageIntro')}</p>
      <UsageChart weeks={usage.weeks} lang={lang} />
      <Source
        note="aiStats.usageNote"
        source="aiStats.usageSource"
        url="https://vercel.com/ai-gateway/leaderboards/models"
        date={formatDay(usage.asOf, lang)}
      />

      <h2>{t('aiStats.ramTitle')}</h2>
      <UpdatedBadge date={ram.updatedAt} lang={lang} />
      <p>{t('aiStats.ramIntro')}</p>
      <RamChart weeks={ram.weeks} lang={lang} />
      <Source
        note="aiStats.ramNote"
        source="aiStats.ramSource"
        url="https://ramlist.com/ram-price-index"
        date={formatDay(ram.asOf, lang)}
      />
    </section>
  );
}
