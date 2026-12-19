import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { PluginCard } from '@/routes/plugins/PluginCard'
import type { PluginInfo, PluginLoadProgress } from '@/routes/plugins/types'

type PluginCardState =
  | 'ready'
  | 'installed'
  | 'working'
  | 'loading'
  | 'error'
  | 'incompatible'
  | 'long'

const pluginId = 'preview.maizhishi'
const hostVersion = {
  version: '1.4.11',
  version_major: 1,
  version_minor: 4,
  version_patch: 11,
}

export function PluginMarketCardExample({
  state = 'ready',
}: {
  state?: PluginCardState
}) {
  const [installed, setInstalled] = useState(state === 'installed')
  const [canUpdate, setCanUpdate] = useState(state === 'installed')
  const [liked, setLiked] = useState(false)
  const [notice, setNotice] = useState('')
  const incompatible = state === 'incompatible'
  const [activityDates] = useState(() => {
    const hour = 3_600_000
    const now = Date.now()
    return {
      published_at: new Date(now - 46 * hour).toISOString(),
      updated_at: new Date(now - 2 * hour).toISOString(),
    }
  })
  const plugin: PluginInfo = {
    id: pluginId,
    ...activityDates,
    installed,
    installed_version: installed ? (canUpdate ? '0.2.3' : '0.2.4') : undefined,
    manifest: {
      id: pluginId,
      manifest_version: 2,
      name:
        state === 'long'
          ? '麦之诗 · 支持经典布局与麦麦观察的界面主题'
          : '麦之诗（界面风格）',
      version: '0.2.4',
      description:
        '以《影之诗》的美术风格装点界面，淡金边框搭配青白与夜蓝两套配色。',
      author: { name: '示例作者' },
      license: 'MIT',
      host_application: { min_version: incompatible ? '1.5.0' : '1.4.11' },
      keywords: ['界面', '主题'],
      default_locale: 'zh',
      plugin_type: 'other',
      display: { icon: { type: 'lucide', value: 'palette' } },
    },
  }
  const progress: PluginLoadProgress | null =
    state === 'working'
      ? {
          operation: 'install',
          stage: 'loading',
          plugin_id: pluginId,
          progress: 48,
          message: '正在解包插件',
          total_plugins: 1,
          loaded_plugins: 0,
        }
      : null

  return (
    <div className="mzs-workbench mx-auto w-full max-w-md space-y-4 py-3">
      <PluginCard
        plugin={plugin}
        gitStatus={{ installed: true }}
        maimaiVersion={hostVersion}
        statsStatus={state === 'loading' || state === 'error' ? state : 'ready'}
        stats={{
          likes: liked ? 122 : 121,
          liked,
          downloads: 8_220,
          rating: 4.9,
          comment_count: 28,
          downloads_growth_rank_7d: 3,
        }}
        loadProgress={progress}
        isLiking={false}
        checkPluginCompatibility={() => !incompatible}
        needsUpdate={() => canUpdate}
        getStatusBadge={() =>
          incompatible ? <Badge variant="destructive">版本不兼容</Badge> : null
        }
        getIncompatibleReason={() =>
          incompatible ? '需要 MaiBot 1.5.0 或更高版本' : null
        }
        onLike={() => setLiked((current) => !current)}
        onDetail={() => setNotice(`打开示例插件详情：${plugin.manifest.name}`)}
        onInstall={() => {
          setInstalled(true)
          setNotice('示例安装完成')
        }}
        onUninstall={() => {
          setInstalled(false)
          setCanUpdate(false)
          setNotice('示例卸载完成')
        }}
        onUpdate={() => {
          setCanUpdate(false)
          setNotice('示例更新完成')
        }}
      />
      {notice && (
        <p role="status" className="text-muted-foreground text-sm">
          {notice}
        </p>
      )}
    </div>
  )
}
