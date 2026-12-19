import { motion, useReducedMotion } from 'motion/react'
import { useContext, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { OrchisStatusFlipContext } from '@/lib/orchis-status-context'
import { Card, CardContent } from '@/components/ui/card'
import { CHART_INITIAL_DIMENSION } from '@/components/ui/chart'
import { cn } from '@/lib/utils'
import type { TimeSeriesData } from './types'

/** Shared by the classic status card and the status area inside the Orchis hero. */
export function OnlineStatusFlipCard({
  onlineData,
  children,
  className,
  retainAcrossLayouts = false,
}: {
  onlineData: readonly TimeSeriesData[]
  children: ReactNode
  className?: string
  retainAcrossLayouts?: boolean
}) {
  const { i18n, t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()
  const session = useContext(OrchisStatusFlipContext)
  const [localFlipped, setLocalFlipped] = useState(false)
  const shared = retainAcrossLayouts ? session : null
  const isFlipped = shared?.flipped ?? localFlipped
  const setIsFlipped = shared?.setFlipped ?? setLocalFlipped
  const [isFlipping, setIsFlipping] = useState(false)
  // 状态轮询不改变在线曲线的数据引用，避免重新启动图表动画。
  const recentOnlineData = useMemo(() => onlineData.slice(-24), [onlineData])
  const recentOnlineSeconds = recentOnlineData.reduce(
    (total, item) => total + item.online_seconds,
    0
  )
  const formatOnlineTime = (seconds: number) => {
    const totalMinutes = Math.round(seconds / 60)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return t('home.time.hoursMinutes', { hours, minutes })
  }
  const faceClassName =
    'absolute inset-0 isolate h-full overflow-visible rounded-lg [backface-visibility:hidden] [will-change:transform]'
  const cardClassName =
    'relative z-10 h-full overflow-hidden transition-[border-color,background-color,box-shadow] duration-300'

  return (
    <button
      type="button"
      data-maibot-status-flip-card="true"
      aria-label={t(isFlipped ? 'home.botStatus.showStatus' : 'home.botStatus.showRecentOnline')}
      aria-pressed={isFlipped}
      className={cn(
        'group focus-visible:ring-primary/55 focus-visible:ring-offset-background relative isolate block h-full min-h-[136px] w-full overflow-visible rounded-lg text-left [perspective:900px] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        className
      )}
      onClick={() => {
        setIsFlipping(!prefersReducedMotion)
        setIsFlipped(!isFlipped)
      }}
    >
      <motion.div
        data-maibot-status-rotor="true"
        className="relative z-10 h-full min-h-[136px] w-full [will-change:transform] [transform-style:preserve-3d]"
        animate={{ rotateY: prefersReducedMotion ? 0 : isFlipped ? 180 : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.46, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => setIsFlipping(false)}
      >
        <motion.div
          data-maibot-status-face="front"
          aria-hidden={isFlipped}
          inert={isFlipped || isFlipping}
          className={faceClassName}
          animate={{ opacity: prefersReducedMotion && isFlipped ? 0 : 1 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0 }}
        >
          {children}
        </motion.div>

        <motion.div
          data-maibot-status-face="back"
          aria-hidden={!isFlipped}
          inert={!isFlipped || isFlipping}
          className={faceClassName}
          style={{ transform: prefersReducedMotion ? 'none' : 'rotateY(180deg)' }}
          animate={{ opacity: prefersReducedMotion && !isFlipped ? 0 : 1 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0 }}
        >
          <Card data-maibot-status-surface="true" className={cardClassName}>
            <CardContent
              data-home-titleless-content="true"
              className="flex h-full flex-col px-3 pt-2.5 pb-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-sm font-black tracking-tight">
                  {t('home.botStatus.recentOnline')}
                </div>
                <div className="text-muted-foreground text-[10px] font-semibold tracking-wide">
                  {t('home.botStatus.recentOnlineRange')}
                </div>
              </div>
              <div
                role="img"
                aria-label={t('home.botStatus.recentOnlineChart')}
                className="mt-1 min-h-0 flex-1"
              >
                <ResponsiveContainer width="100%" height="100%" initialDimension={CHART_INITIAL_DIMENSION}>
                  <BarChart
                    data={recentOnlineData}
                    margin={{ top: 5, right: 0, bottom: 0, left: 0 }}
                  >
                    <XAxis dataKey="timestamp" hide />
                    <YAxis domain={[0, 3600]} hide />
                    {/* Tooltip 按变换后的 DOM 尺寸反复测量、定位，3D 翻转中会形成更新循环。
                        只在背面翻转完成后挂载；active=false 仍会测量，不能阻止循环。 */}
                    {isFlipped && !isFlipping && (
                      <Tooltip
                        cursor={{ fill: 'hsl(var(--muted) / 0.32)' }}
                        contentStyle={{
                          background: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: 8,
                          color: 'hsl(var(--popover-foreground))',
                          fontSize: 11,
                        }}
                        formatter={(value) => [
                          formatOnlineTime(Number(value)),
                          t('home.botStatus.online'),
                        ]}
                        labelFormatter={(value) =>
                          new Intl.DateTimeFormat(i18n.resolvedLanguage ?? i18n.language, {
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(String(value)))
                        }
                      />
                    )}
                    <Bar
                      dataKey="online_seconds"
                      fill="hsl(var(--primary) / 0.68)"
                      maxBarSize={7}
                      radius={[3, 3, 1, 1]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-1.5">
                <span className="text-muted-foreground text-[10px]">
                  {t('home.botStatus.clickToReturn')}
                </span>
                <span className="text-xs font-bold tabular-nums">
                  {t('home.botStatus.recentOnlineTotal', {
                    time: formatOnlineTime(recentOnlineSeconds),
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </button>
  )
}
