'use client'

import type { AiStats, RankedModel } from '@/utils/aiStats';
import { useTranslation } from 'react-i18next';

type Column = 'rank' | 'overallRank' | 'model' | 'lab' | 'type' | 'license' | 'score';

function RankingTable({ title, models, columns }: { title: string; models: RankedModel[]; columns: Column[] }) {
  const { t } = useTranslation();

  const cell = (model: RankedModel, column: Column, index: number) => {
    switch (column) {
      case 'rank': return index + 1;
      case 'overallRank': return model.rank;
      case 'model': return (
        <>
          <strong className="font-semibold">{model.name}</strong>
          <span className="block text-xs text-gray-500 sm:hidden dark:text-gray-400">{model.lab}</span>
        </>
      );
      case 'lab': return model.lab;
      case 'type': return <TypeBadge open={model.open} />;
      case 'license': return model.license;
      case 'score': return model.score;
    }
  };
  // On phones the lab moves under the model name, so that every column fits.
  const cellClass = (column: Column) => {
    if (column === 'lab') return 'hidden sm:table-cell';
    if (column === 'score') return 'px-2.5! text-right! tabular-nums sm:px-3.5!';
    if (column === 'rank' || column === 'overallRank') return 'w-px px-2.5! text-right! tabular-nums sm:px-3.5!';
    return 'px-2.5! sm:px-3.5!';
  };

  return (
    <>
      <h3>{title}</h3>
      <div className="surface-card overflow-x-auto rounded-xl dark:bg-dark/50">
        <table className="m-0! table!" aria-label={title}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className={cellClass(column)}>
                  {t(`aiStats.${column}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {models.map((model, index) => (
              <tr key={model.name}>
                {columns.map((column) => (
                  <td key={column} className={cellClass(column)}>
                    {cell(model, column, index)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function TypeBadge({ open }: { open: boolean }) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={`h-2.5 w-2.5 rounded-sm ${open ? 'bg-usage-open' : 'bg-usage-closed'}`} aria-hidden="true" />
      {t(open ? 'aiStats.open' : 'aiStats.closed')}
    </span>
  );
}

export default function ModelRankings({ rankings }: { rankings: AiStats['rankings'] }) {
  const { t } = useTranslation();
  const all = [...rankings.closed, ...rankings.open].sort((a, b) => a.rank - b.rank);

  return (
    <>
      <RankingTable
        title={t('aiStats.closedTable')}
        models={rankings.closed}
        columns={['rank', 'model', 'lab', 'score']}
      />
      <RankingTable
        title={t('aiStats.openTable')}
        models={rankings.open}
        columns={['rank', 'model', 'lab', 'license', 'score']}
      />
      <RankingTable
        title={t('aiStats.allTable')}
        models={all}
        columns={['overallRank', 'model', 'lab', 'type', 'score']}
      />
    </>
  );
}
