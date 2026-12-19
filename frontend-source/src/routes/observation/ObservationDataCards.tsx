import { useTranslation } from 'react-i18next'
import { BoardScreen } from '@/components/ui/board'
import { SegmentedMeter } from '@/components/ui/segmented-meter'
import { formatCacheRate } from '@/routes/home/StatisticsCards'
import type { StatisticsSummary } from '@/routes/home/types'

export function ObservationCacheBody({ summary, pending }: { summary?: Pick<StatisticsSummary, 'cache_hit_rate' | 'chat_cache_hit_rate'>; pending: string }) {
  const { t } = useTranslation()
  return (
        <BoardScreen className="flex flex-col">
          {[
            { label: t('home.cache.all'), rate: summary?.cache_hit_rate ?? null },
            { label: t('home.cache.chat'), rate: summary?.chat_cache_hit_rate ?? null },
          ].map((item) => (
            <div key={item.label} data-observation-cache-row="true">
              <div className="flex items-baseline justify-between gap-2">
                <span data-board-label="true">{item.label}</span>
                <strong data-board-number="true" className="text-2xl">
                  {summary ? formatCacheRate(item.rate) : pending}
                </strong>
              </div>
              <SegmentedMeter
                label={item.label}
                total={100}
                segments={[
                  {
                    label: item.label,
                    value: item.rate === null ? 0 : item.rate * 100,
                    className: 'bg-primary',
                  },
                ]}
                className="h-2"
              />
            </div>
          ))}
        </BoardScreen>
  )
}

export function ObservationModelsBody({ models, pending }: { models: { rows: { name: string; value: number }[]; total: number }; pending: string }) {
  const { t } = useTranslation()
  return (
        <BoardScreen className="flex flex-col justify-between gap-2">
          {models.rows.length === 0 ? (
            <p data-board-label="true" className="m-auto">
              {t('observation.noData')}
            </p>
          ) : (
            <>
              <div data-observation-model-bar="true" aria-hidden="true">
                {models.rows.map((row, index) => (
                  <span key={row.name} data-model-index={index} style={{ flexGrow: row.value }} />
                ))}
              </div>
              {models.rows.map((row, index) => (
                <div
                  key={row.name}
                  data-observation-model-row={index}
                  className="flex items-center gap-2 text-xs"
                >
                  <span data-observation-model-dot={index} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{row.name}</span>
                  <span data-board-number="true">
                    {models.total > 0
                      ? `${((row.value / models.total) * 100).toFixed(1)}%`
                      : pending}
                  </span>
                </div>
              ))}
            </>
          )}
        </BoardScreen>
  )
}
