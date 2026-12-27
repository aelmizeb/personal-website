'use client'

import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { formatDay, type AiStats } from '@/utils/aiStats';
import { Trans, useTranslation } from 'react-i18next';
import ModelRankings from './ModelRankings';
import UsageChart from './UsageChart';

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
  const { rankings, usage } = stats;

  return (
    <section className="article-content my-10">
      <h2>{t('aiStats.rankingsTitle')}</h2>
      <UpdatedBadge date={rankings.updatedAt} lang={lang} />
      <p>{t('aiStats.rankingsIntro')}</p>
      <ModelRankings rankings={rankings} />
      <Source
        note="aiStats.rankingsNote"
        source="aiStats.rankingsSource"
        url="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset"
        date={formatDay(rankings.asOf, lang)}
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
    </section>
  );
}
