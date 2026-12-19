/**
 * useBotStatus —— 机器人运行状态领域 hook（页面逻辑下沉）。
 *
 * 收编 index.tsx 的机器人状态状态机：botStatus / isBotStatusLoading，
 * 以及 fetchBotStatus（30s TTL 模块级缓存）、30s 轮询、visibilitychange / focus 刷新。
 *
 * 设计判断：
 * - 不引入 useQuery —— 保留手写 30s TTL 缓存（botStatusCache）跨实例存活。
 * - fetchBotStatus 依赖为空数组，引用稳定，轮询/可见性 effect 不会反复重建。
 */
import { useCallback, useEffect, useRef, useState } from 'react'

import { backendApi } from '@/lib/http'

import type { BotStatus } from '../types'

const BOT_STATUS_CACHE_TTL = 30_000

// Bot switches remount the home. Never show another instance's status while it loads.
const statuses = new Map<string, { timestamp: number; data: BotStatus }>()
const failed = new Set<string>()

export function useBotStatus(scope = '') {
  const botStatusCache = statuses.get(scope)
  const lastRequestFailed = failed.has(scope)
  const [botStatus, setBotStatus] = useState<BotStatus | null>(botStatusCache?.data ?? null)
  const [isBotStatusLoading, setIsBotStatusLoading] = useState(!botStatusCache)
  const [botStatusUpdatedAt, setBotStatusUpdatedAt] = useState(botStatusCache?.timestamp ?? null)
  const [botStatusRequestFailed, setBotStatusRequestFailed] = useState(lastRequestFailed)
  const inFlightRequestRef = useRef<Promise<void> | null>(null)

  // 使用 ref 跟踪组件是否已卸载，防止内存泄漏
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // 获取机器人状态
  const fetchBotStatus = useCallback(
    (force = false): Promise<void> => {
      const cached = statuses.get(scope)
      const cachedStatus =
        !force &&
        !failed.has(scope) &&
        cached &&
        Date.now() - cached.timestamp <= BOT_STATUS_CACHE_TTL
          ? cached.data
          : null
      if (cachedStatus) {
        setBotStatus(cachedStatus)
        setBotStatusUpdatedAt(cached?.timestamp ?? null)
        setBotStatusRequestFailed(false)
        setIsBotStatusLoading(false)
        return Promise.resolve()
      }

      if (inFlightRequestRef.current) {
        return inFlightRequestRef.current
      }

      setIsBotStatusLoading(true)
      const request = (async () => {
        try {
          const data = await backendApi.get<BotStatus>('/api/webui/system/status')
          if (!isMountedRef.current) return
          failed.delete(scope)
          const timestamp = Date.now()
          statuses.set(scope, { timestamp, data })
          setBotStatus(data)
          setBotStatusUpdatedAt(timestamp)
          setBotStatusRequestFailed(false)
        } catch (error) {
          console.error('获取机器人状态失败:', error)
          if (isMountedRef.current) {
            failed.add(scope)
            setBotStatusRequestFailed(true)
            if (!statuses.has(scope)) setBotStatus(null)
          }
        } finally {
          if (isMountedRef.current) {
            setIsBotStatusLoading(false)
          }
        }
      })()

      inFlightRequestRef.current = request
      void request.finally(() => {
        if (inFlightRequestRef.current === request) {
          inFlightRequestRef.current = null
        }
      })
      return request
    },
    [scope]
  )

  // 上一次请求完成后再开始 30s 计时；页面隐藏时暂停轮询。
  useEffect(() => {
    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout> | null = null

    const clearScheduledRefresh = () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
    }

    const scheduleRefresh = () => {
      clearScheduledRefresh()
      if (cancelled || document.visibilityState !== 'visible') {
        return
      }
      timeoutId = setTimeout(() => {
        void refreshBotStatus()
      }, BOT_STATUS_CACHE_TTL)
    }

    const refreshBotStatus = async () => {
      clearScheduledRefresh()
      if (cancelled || document.visibilityState !== 'visible') {
        return
      }
      await fetchBotStatus(true)
      scheduleRefresh()
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshBotStatus()
      } else {
        clearScheduledRefresh()
      }
    }

    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshBotStatus()
      }
    }

    scheduleRefresh()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)

    return () => {
      cancelled = true
      clearScheduledRefresh()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [fetchBotStatus])

  return {
    botStatus,
    isBotStatusLoading,
    botStatusUpdatedAt,
    botStatusRequestFailed,
    fetchBotStatus,
  }
}
