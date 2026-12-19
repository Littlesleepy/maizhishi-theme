/**
 * useLocalCacheMetrics —— 本地存储占用领域 hook（页面逻辑下沉）。
 *
 * 收编 index.tsx 的 localCacheStats 状态机与 fetchLocalCacheStats（15min TTL 模块级缓存）。
 */
import { useCallback, useEffect, useRef, useState } from 'react'

import { getLocalCacheStats, type LocalCacheStats } from '@/lib/system-api'

const LOCAL_CACHE_STATS_CACHE_TTL = 15 * 60_000

// 模块级缓存（跨组件实例存活）
const statsByBot = new Map<string, { timestamp: number; data: LocalCacheStats }>()

export function useLocalCacheMetrics(scope = '') {
  const localCacheStatsCache = statsByBot.get(scope)
  const [localCacheStats, setLocalCacheStats] = useState<LocalCacheStats | null>(
    localCacheStatsCache?.data ?? null
  )
  const [isLocalCacheStatsLoading, setIsLocalCacheStatsLoading] = useState(!localCacheStatsCache)

  // 使用 ref 跟踪组件是否已卸载，防止内存泄漏
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const fetchLocalCacheStats = useCallback(
    async (force = false) => {
      const cached = statsByBot.get(scope)
      const cachedStats =
        !force && cached && Date.now() - cached.timestamp <= LOCAL_CACHE_STATS_CACHE_TTL
          ? cached.data
          : null
      if (cachedStats) {
        setLocalCacheStats(cachedStats)
        setIsLocalCacheStatsLoading(false)
        return
      }

      setIsLocalCacheStatsLoading(true)
      try {
        const stats = await getLocalCacheStats()
        if (
          !Array.isArray(stats?.directories) ||
          !stats.database ||
          !Number.isFinite(stats.database.total_size) ||
          !Array.isArray(stats.database.files) ||
          !Array.isArray(stats.database.tables) ||
          !stats.directories.every(
            (entry) =>
              typeof entry?.key === 'string' &&
              Number.isFinite(entry.total_size) &&
              Number.isFinite(entry.file_count) &&
              Number.isFinite(entry.db_records)
          )
        ) {
          throw new Error('存储统计响应缺少首页所需的数据')
        }
        if (isMountedRef.current) {
          statsByBot.set(scope, { timestamp: Date.now(), data: stats })
          setLocalCacheStats(stats)
        }
      } catch (error) {
        console.error('获取本地存储占用失败:', error)
        if (isMountedRef.current && !statsByBot.has(scope)) {
          setLocalCacheStats(null)
        }
      } finally {
        if (isMountedRef.current) {
          setIsLocalCacheStatsLoading(false)
        }
      }
    },
    [scope]
  )

  return {
    localCacheStats,
    isLocalCacheStatsLoading,
    fetchLocalCacheStats,
  }
}
