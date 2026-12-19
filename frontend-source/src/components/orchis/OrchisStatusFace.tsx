import { useTranslation } from 'react-i18next'
import { StatusLight, type LightStatus } from '@/components/ui/status-light'
import { LloydDots } from './LloydDots'

import type { RuntimeState } from './runtime-state'

export function OrchisStatusFace({
  state,
  evolved,
  uptime,
  memory,
  visual,
  updatedAt,
  pet,
}: {
  state: RuntimeState
  evolved: boolean
  uptime: number | null
  memory: boolean | null
  visual: boolean | null
  updatedAt?: number | null
  pet?: LightStatus
}) {
  const { t, i18n } = useTranslation()
  const connected = state === 'running' || state === 'stopped'
  const features = [
    { key: 'visual', label: t('home.botStatus.visualEnabled'), enabled: visual },
    { key: 'memory', label: t('home.botStatus.memoryEnabled'), enabled: memory },
  ]
  return (
    <section className="orchis-observation-runtime" aria-label={t('home.botStatus.title')}>
      <div className="orchis-ui orchis-observation-dots" data-theme={evolved ? 'dark' : 'light'}>
        <LloydDots state={state} evolved={evolved} variant="observation" />
      </div>
      <div>
        <div className="orchis-observation-runtime-head" data-runtime-state={state}>
          <h3>
            {state === 'running'
              ? t('home.botStatus.orchisRunning', '麦麦正在活动')
              : t(`home.botStatus.${state}`)}
          </h3>
          {connected && (
            <span className="orchis-observation-runtime-tag">
              {t('home.botStatus.orchisConnected', '连接正常')}
            </span>
          )}
        </div>
        {connected && uptime !== null && (
          <p>
            {t('observation.uptime')}{' '}
            <b>
              {t('home.time.hoursMinutes', {
                hours: Math.floor(uptime / 3600),
                minutes: Math.floor((uptime % 3600) / 60),
              })}
            </b>
          </p>
        )}
        {state === 'unknown' && updatedAt != null && (
          <p>
            {t('observation.statusUpdatedAt', {
              defaultValue: '状态更新于 {{time}}',
              time: new Intl.DateTimeFormat(i18n.resolvedLanguage, {
                hour: '2-digit',
                minute: '2-digit',
              }).format(updatedAt),
            })}
          </p>
        )}
        <div className="orchis-observation-runtime-features">
          {features.map(({ key, label, enabled }) => {
            const detail = t(
              enabled === null
                ? 'home.botStatus.unknown'
                : enabled
                  ? 'home.botStatus.enabled'
                  : 'home.botStatus.disabled'
            )
            return (
              <span
                key={key}
                className="inline-flex items-center gap-2"
                role="status"
                aria-label={`${label}：${detail}`}
              >
                <StatusLight
                  status={enabled === null ? 'mixed' : enabled ? 'on' : 'off'}
                  decorative
                />
                {label}
                {enabled === null && <small>（{detail}）</small>}
              </span>
            )
          })}
          {pet && (
            <span className="inline-flex items-center gap-2">
              <StatusLight status={pet} decorative />
              {t('observation.pet.enabledLamp')}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
