/**
 * useFeatureStatus —— 功能启用状态领域 hook（页面逻辑下沉）。
 *
 * 收编 index.tsx 的 featureStatus 状态机与 fetchFeatureStatus：
 * 通过 getBotConfigCached / getModelConfigCached 解析记忆（a_memorix.plugin.enabled）
 * 与视觉（model_task_config.vlm.model_list 是否含有效模型）开关。
 */
import { useCallback, useEffect, useRef, useState } from 'react'

import { getBotConfigCached, getModelConfigCached } from '@/lib/config-api'

import type { FeatureStatus } from '../types'

export function useFeatureStatus() {
  const [featureStatus, setFeatureStatus] = useState<FeatureStatus>({
    memoryEnabled: null,
    visualEnabled: null,
  })

  // 使用 ref 跟踪组件是否已卸载，防止内存泄漏
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const latestRequest = useRef(0)
  const fetchFeatureStatus = useCallback(async () => {
    const request = ++latestRequest.current
    const [bot, model] = await Promise.allSettled([getBotConfigCached(), getModelConfigCached()])
    if (!isMountedRef.current || request !== latestRequest.current) return
    const botConfig = configData(bot)
    const modelConfig = configData(model)
    const memorix = botConfig?.a_memorix as { plugin?: { enabled?: boolean } } | undefined
    const tasks = modelConfig?.model_task_config as { vlm?: { model_list?: unknown } } | undefined
    const models = tasks?.vlm?.model_list
    setFeatureStatus({
      memoryEnabled: botConfig ? memorix?.plugin?.enabled === true : null,
      visualEnabled: modelConfig
        ? Array.isArray(models) && models.some((name) => String(name ?? '').trim().length > 0)
        : null,
    })
  }, [])

  return {
    featureStatus,
    fetchFeatureStatus,
  }
}

function configData(result: PromiseSettledResult<unknown>): Record<string, unknown> | null {
  if (result.status !== 'fulfilled' || !result.value || typeof result.value !== 'object')
    return null
  const payload = result.value as Record<string, unknown>
  if (payload.success === false) return null
  const config = 'config' in payload ? payload.config : payload
  return config && typeof config === 'object' && !Array.isArray(config)
    ? (config as Record<string, unknown>)
    : null
}
