import type { CSSProperties, KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'

const TIME_RANGES = [24, 168, 720] as const
const PERIOD_LABELS = ['24H', '7D', '30D'] as const

export function PeriodSwitch({
  themed = false,
  value,
  label,
  onChange,
}: {
  value: number
  label: string
  onChange: (hours: number) => void
  themed?: boolean
}) {
  const { t } = useTranslation()
  const labels = themed
    ? [t('home.timeRange.24h'), t('home.timeRange.7d'), t('home.timeRange.30d')]
    : PERIOD_LABELS
  const index = Math.max(0, TIME_RANGES.indexOf(value as (typeof TIME_RANGES)[number]))
  // 方向键在三档之间循环，焦点跟着选中的那一档走
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const offset =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0
    if (!offset) return
    event.preventDefault()
    const next = (index + offset + TIME_RANGES.length) % TIME_RANGES.length
    onChange(TIME_RANGES[next])
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus()
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-observation-period="true"
      style={{ '--period-index': index } as CSSProperties}
    >
      {!themed && <span data-observation-period-thumb="true" aria-hidden="true" />}
      {TIME_RANGES.map((hours, i) => (
        <button
          key={hours}
          type="button"
          role="radio"
          aria-checked={hours === value}
          tabIndex={hours === value ? 0 : -1}
          onClick={() => onChange(hours)}
          onKeyDown={handleKeyDown}
        >
          {labels[i]}
        </button>
      ))}
    </div>
  )
}
