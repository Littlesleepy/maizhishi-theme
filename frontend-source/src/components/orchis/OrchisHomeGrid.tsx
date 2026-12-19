import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useMediaQuery } from '@/hooks/use-media-query'
import { MOBILE_LAYOUT_MEDIA_QUERY, useLayoutVersionSetting } from '@/lib/layout-version'
import { nativeRegion, nativeSpan, packNativeRows } from './native-regions'
import { OrchisCompactObservationHero } from './OrchisObservationHero'
import type { NativeRegion } from './native-regions'

interface NativeItem {
  id: string
  node: ReactNode
  width?: string
}

const compactFullWidthCards = new Set([
  'orchis:hero',
  'builtin:bot-status',
  'builtin:stats-overview',
  'builtin:hitokoto',
])

export function OrchisHomeGrid({
  items,
  regions,
  rowModes,
  editing,
  onRowMode,
  mainHeader,
  actions,
}: {
  items: NativeItem[]
  regions: Record<string, NativeRegion>
  rowModes: Record<string, 'low' | 'high'>
  editing: boolean
  onRowMode: (key: string) => void
  mainHeader?: ReactNode
  actions?: ReactNode
}) {
  const compact = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  const layout = useLayoutVersionSetting()
  const observation = compact && layout === 'observation'
  // Editing exposes each original card and its drag/hide controls.
  const combined = observation && !editing && items.some(item => item.id === 'orchis:hero')
  const status = combined ? items.find(item => item.id === 'builtin:bot-status') : undefined
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const resize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const compactColumns = width >= 768 ? 2 : 1
  const columnsByRegion = {
    companion: 1,
    main: compact ? compactColumns : width <= 1050 ? 1 : 2,
    secondary: compact ? compactColumns : width >= 2200 ? 4 : width > 1270 ? 3 : 2,
  }
  const compactTracks = compact ? { gridTemplateColumns: `repeat(${compactColumns}, minmax(0, 1fr))` } : undefined
  const render = (region: NativeRegion, index: number) => {
    const columns = columnsByRegion[region]
    const entries = items
      .filter(item => item !== status && nativeRegion(item.id, regions) === region)
      .map((item) => ({
        ...item,
        span: compact && compactFullWidthCards.has(item.id)
          ? columns
          : nativeSpan(item.id, columns, item.width),
      }))
    const rows = packNativeRows(entries, columns),
      modes = new Map<string, { key: string; first: boolean }>()
    rows.forEach((row, i) =>
      row.forEach((item, j) =>
        modes.set(item.id, { key: String(1000 + index * 1000 + i), first: j === 0 })
      )
    )
    const nodes: ReactNode[] = entries.map((item) => {
      const row = modes.get(item.id)!
      return (
        <div
          className="native-slot"
          key={item.id}
          data-native-region={region}
          data-density={rowModes[row.key] ?? 'auto'}
          style={{ gridColumn: `span ${item.span}` }}
        >
          {editing && row.first && (
            <button
              className="native-row-mode quiet-button"
              type="button"
              onClick={() => onRowMode(row.key)}
              aria-label={`调整本行高度：${item.id}`}
            >
              {rowModes[row.key] === 'high' ? '舒展行' : '紧凑行'} ↔
            </button>
          )}
          {combined && item.id === 'orchis:hero'
            ? <OrchisCompactObservationHero status={status?.node} actions={actions} />
            : item.node}
        </div>
      )
    })
    if (region === 'companion' && actions && !combined) {
      const statusIndex = entries.findIndex((item) => item.id === 'builtin:bot-status')
      nodes.splice(
        statusIndex >= 0 ? statusIndex + 1 : nodes.length,
        0,
        <div
          key="orchis:actions"
          className="orchis-status-actions"
          role="group"
          aria-label="主页操作"
        >
          {actions}
        </div>
      )
    }
    return nodes
  }
  const hasCompanion = (!!actions && !combined) || items.some(item => item !== status && nativeRegion(item.id, regions) === 'companion')
  const mainColumn = (
    <div key="main" className="native-main-column">
      {!compact && mainHeader}
      <div className="main-grid" style={compactTracks}>{render('main', 0)}</div>
    </div>
  )
  const companion = hasCompanion && (
    <aside key="companion" className="companion" aria-label="奥契丝与运行状态">
      {render('companion', 1)}
    </aside>
  )
  return (
    <div className="native-home-grid" data-native-editor={editing} data-native-home-compact={compact} data-compact-observation={observation}>
      {compact && mainHeader}
      <div
        className="home-layout"
        style={hasCompanion ? undefined : { gridTemplateColumns: 'minmax(0,1fr)' }}
      >
        {compact ? [companion, mainColumn] : [mainColumn, companion]}
      </div>
      <section className="lower-heading">
        <div>
          <img
            className="section-diamond"
            src="/themes/orchis/native/assets/wb/utx_icon_footer_metaverse_active.png"
            alt=""
          />
          <h2>工作台</h2>
          <span className="section-subtitle">每一份记录，都值得珍藏</span>
        </div>
      </section>
      <div className="secondary-grid" style={compactTracks}>{render('secondary', 2)}</div>
    </div>
  )
}
