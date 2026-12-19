import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { formatNumber } from '@/routes/home/statistics-format'
import type { StatisticsSummary } from '@/routes/home/types'
import { OrchisIcon } from './OrchisPrimitives'

/** The observation overview, shared by the live home and its offline preview. */
export function OrchisObservationMetrics({
  summary,
  pending,
  footer,
}: {
  summary?: StatisticsSummary
  pending: string
  footer?: ReactNode
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage || i18n.language
  const entries = [
    {
      key: 'totalRequests',
      icon: 'trend',
      value: summary && formatNumber(summary.total_requests, locale),
    },
    {
      key: 'tokenUsage',
      icon: 'tokens',
      value: summary && formatNumber(summary.total_tokens, locale),
    },
    {
      key: 'totalCost',
      icon: 'cost',
      value:
        summary &&
        `¥${Math.abs(summary.total_cost) >= 100_000 ? formatNumber(summary.total_cost, locale) : summary.total_cost.toFixed(2)}`,
      detail: summary && `¥${summary.total_cost.toFixed(2)}`,
    },
    {
      key: 'avgResponse',
      icon: 'latency',
      value: summary && summary.avg_response_time.toFixed(2),
      unit: 's',
    },
    {
      key: 'onlineTime',
      icon: 'uptime',
      value: summary && (summary.online_time / 3600).toFixed(1),
      unit: 'h',
    },
    {
      key: 'messageProcessing',
      icon: 'chat',
      value: summary && formatNumber(summary.total_messages, locale),
    },
  ]

  return (
    <div className="orchis-observation-overview">
      <dl className="orchis-observation-metrics">
        {entries.map(({ key, icon, value, unit, detail }) => (
          <div key={key} className="orchis-observation-metric">
            <dt>
              <OrchisIcon name={icon} />
              <span>{t(`home.stats.${key}`)}</span>
            </dt>
            <dd data-board-number="true" title={detail}>
              {value ?? pending}
              {value !== undefined && unit && <small>{unit}</small>}
            </dd>
          </div>
        ))}
      </dl>
      {footer && <footer>{footer}</footer>}
    </div>
  )
}
