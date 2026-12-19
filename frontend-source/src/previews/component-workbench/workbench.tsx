import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Columns2, Layers3, RotateCcw, Search } from 'lucide-react'

import { catalog, categories, getExample } from './catalog'
import { getSourceUsage, inventory, type InventorySource } from './inventory'
import { previewUrl, readLocation, themeLabels, viewportPresets, type PreviewLocation } from './location'
import type { WorkbenchExample } from './types'
import './workbench.css'

type Location = ReturnType<typeof readLocation>
const reviewKey = `maizhishi-workbench-reviewed-${inventory.version}`
const findingKey = `${reviewKey}-findings`
const normalizeSource = (source: string) =>
  source.replace(/^(?:@\/|src\/)/, '').replace(/\.[jt]sx?$/, '')
const indexedSources = new Map(inventory.sources.map(source => [normalizeSource(source.source), source]))
const examplesBySource = new Map(inventory.sources.map(source => [
  source.source, catalog.filter(example => normalizeSource(example.source) === normalizeSource(source.source)),
]))
const reviewWidths = [390, 1440, 2560, 3840]
const reviewModes = ['light', 'dark']
const linkedReviews: Record<string, string> = {
  'announcer-context': 'announcer',
}
const otherThemeItems = new Set(['millennium-icons', 'millennium-icon-set'])
const reviewGaps: Record<string, string> = {
  'input': '检查表单中的聚焦、错误、只读、禁用和文件选择。',
  'select': '检查展开、键盘移动、当前选项和长文本。',
  'dialog': '检查关闭按钮、焦点恢复、桌面抽屉和手机底部弹层。',
  'tabs': '检查选中、键盘焦点和长标签换行。',
  'table': '检查密集数据、行选中和窄屏横向滚动。',
}
const findingLabels = { pending: '待适配', partial: '部分适配' } as const
type Finding = { status: keyof typeof findingLabels; note: string }

function reviewId(example: WorkbenchExample, state: string, style: string, mode: string, width: number) {
  const fingerprint = indexedSources.get(normalizeSource(example.source))?.fingerprint ?? ''
  return [example.id, state, style, mode, width, fingerprint,
    inventory.styleFingerprint, inventory.previewFingerprint].join(':')
}

function orchisReview(example: WorkbenchExample, reviews: Set<string>) {
  const matched = example.states.flatMap(({ id }) => reviewModes.flatMap(mode =>
    reviewWidths.map(width => reviewId(example, id, 'orchis', mode, width)),
  ))
  const done = matched.filter(key => reviews.has(key)).length
  return { done, total: matched.length, accepted: done === matched.length }
}

function readReviews(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(reviewKey) ?? '[]')
    return Array.isArray(stored) ? stored.filter(value => typeof value === 'string') : []
  } catch {
    return []
  }
}

function readFindings(): Record<string, Finding> {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(findingKey) ?? '{}')
    if (!values || typeof values !== 'object') return {}
    return Object.fromEntries(Object.entries(values).filter(([, entry]) =>
      entry && (entry.status === 'pending' || entry.status === 'partial') && typeof entry.note === 'string',
    ))
  } catch {
    return {}
  }
}

function viewLink(example: WorkbenchExample, location: Location) {
  return '?' + new URLSearchParams({
    ...location, item: example.id, state: example.states[0].id, width: String(location.width),
  })
}

function PreviewPane({
  params, width, zoom, revision, compared,
}: {
  params: PreviewLocation
  width: number
  zoom: number
  revision: number
  compared?: boolean
}) {
  const src = previewUrl(params)
  const scale = zoom / 100
  const frameHeight = 640
  const title = `${themeLabels[params.style]} · ${params.mode === 'dark' ? '深色' : '浅色'}`
  return (
    <section className="wb-pane">
      <header className="wb-pane-header">
        <div><strong>{title}</strong><span>{width ? `${width}px` : '自适应宽度'}</span></div>
        <a className="wb-icon" href={src} target="_blank" rel="noopener" aria-label={`独立打开 ${title}`} title="独立打开，视口随新窗口">
          <ArrowUpRight size={16} />
        </a>
      </header>
      <div className="wb-pane-scroll" tabIndex={width ? 0 : undefined} aria-label={width ? `${title} 画布，可横向滚动` : undefined}>
        <div className="wb-frame-size" style={{ width: width ? width * scale : '100%', height: frameHeight * scale }}>
          <iframe
            key={revision}
            title={compared ? `对照 · ${title}` : `组件预览 · ${title}`}
            src={src}
            sandbox="allow-scripts allow-same-origin allow-downloads"
            referrerPolicy="no-referrer"
            style={{
              width: width || `${100 / scale}%`,
              height: frameHeight,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </section>
  )
}

function SourceDetails({ example }: { example: WorkbenchExample }) {
  const indexed = indexedSources.get(normalizeSource(example.source))
  const pages = [...new Set([
    ...example.pages ?? [],
    ...getSourceUsage(`src/${normalizeSource(example.source)}`).flatMap(page => page.routes.length ? page.routes : [page.id]),
  ])]
  const styles = [...new Set([...(indexed?.styles ?? []), ...example.styles ?? []])]
  return (
    <details className="wb-source">
      <summary>源码与使用位置</summary>
      <dl>
        <div><dt>组件源码</dt><dd><code>{indexed?.source ?? `src/${example.source}`}</code></dd></div>
        {pages.length > 0 && <div><dt>使用位置</dt><dd>{pages.map(page => <code key={page}>{page} </code>)}</dd></div>}
        {styles.length > 0 && <div><dt>样式入口</dt><dd>{styles.map(style => <code key={style}>{style}</code>)}</dd></div>}
        {!!example.assets?.length && <div><dt>素材</dt><dd>{example.assets.map(asset => <code key={asset}>{asset}</code>)}</dd></div>}
      </dl>
    </details>
  )
}

function SourceRow({ source, location }: { source: InventorySource; location: Location }) {
  const examples = examplesBySource.get(source.source) ?? []
  return (
    <details className="wb-inventory-row">
      <summary>
        <span>{source.names.join(' / ') || source.source.split('/').at(-1)}</span>
        <small data-registered={examples.length > 0}>{examples.length > 0 ? `${examples.length} 个样例` : '待补独立样例'}</small>
      </summary>
      <code>{source.source}</code>
      {examples.map(example => <a key={example.id} href={viewLink(example, location)}>{example.name} ↗</a>)}
      {source.inlineCandidates.length > 0 && (
        <div>内联控件候选 <code>{source.inlineCandidates.map(candidate => `${candidate.owner ? candidate.owner + ' / ' : ''}${candidate.name}:${candidate.line}`).join(' · ')}</code></div>
      )}
    </details>
  )
}

function InventoryView({ location }: { location: Location }) {
  const [pageId, setPageId] = useState('')
  const [query, setQuery] = useState('')
  const [unregistered, setUnregistered] = useState(false)
  const page = inventory.pages.find(entry => entry.id === pageId)
  const sources = inventory.sources.filter(source =>
    (!page || page.sources.includes(source.source)) &&
    (!unregistered || !examplesBySource.get(source.source)?.length) &&
    `${source.source} ${source.names.join(' ')} ${source.inline.join(' ')}`.toLowerCase().includes(query.toLowerCase().trim()),
  )
  const registered = inventory.sources.filter(source => examplesBySource.get(source.source)?.length).length
  return (
    <section className="wb-inventory">
      <div className="wb-intro">
        <h1>页面覆盖清单</h1>
        <p>Dashboard {inventory.version} · {inventory.pages.length} 个页面与外壳 · {registered} / {inventory.sources.length} 个源码模块已登记独立样例</p>
      </div>
      <div className="wb-options">
        <label>页面
          <select aria-label="页面" value={pageId} onChange={event => setPageId(event.target.value)}>
            <option value="">全部页面</option>
            {inventory.pages.map(page => <option key={page.id} value={page.id}>{page.routes.join(' / ') || page.id}</option>)}
          </select>
        </label>
        <label>源码搜索
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="模块、组件或控件名称" />
        </label>
        <label className="wb-check">
          <input type="checkbox" checked={unregistered} onChange={event => setUnregistered(event.target.checked)} />只看待补项
        </label>
      </div>
      <p className="wb-count" role="status">{sources.length} 个匹配模块。源码登记和视觉验收分别记录，内联控件候选需结合真实页面确认。</p>
      <div className="wb-inventory-list">{sources.map(source => <SourceRow key={source.source} source={source} location={location} />)}</div>
    </section>
  )
}

function App() {
  const [location, setLocation] = useState(() => readLocation(window.location.search))
  const [mode, setMode] = useState<'examples' | 'inventory'>(() =>
    new URLSearchParams(window.location.search).get('view') === 'inventory' ? 'inventory' : 'examples',
  )
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [zoom, setZoom] = useState(100)
  const [revision, setRevision] = useState(0)
  const directory = useRef<HTMLElement>(null)
  const [reviews, setReviews] = useState(readReviews)
  const [findings, setFindings] = useState(readFindings)
  const example = getExample(location.item) ?? getExample('button') ?? catalog[0]
  const state = example.states.find(state => state.id === location.state) ?? example.states[0]
  const params = { ...location, item: example.id, state: state.id }
  const approval = reviewId(example, state.id, params.style, params.mode, params.width)
  const reviewSet = new Set(reviews)
  const reviewed = catalog.filter(item =>
    !otherThemeItems.has(item.id) && !linkedReviews[item.id] && !findings[item.id] &&
      orchisReview(item, reviewSet).accepted,
  ).length
  const linked = linkedReviews[example.id] ? getExample(linkedReviews[example.id]) : undefined
  const coverage = orchisReview(linked ?? example, reviewSet)
  const finding = findings[(linked ?? example).id]
  const status = otherThemeItems.has(example.id) ? '千禧专用'
    : finding ? findingLabels[finding.status] : coverage.accepted ? '已验收' : '待验收'

  useEffect(() => {
    const list = directory.current
    const selected = list?.querySelector('[aria-current="page"]')
    if (!list || !selected) return
    const viewport = list.getBoundingClientRect()
    const row = selected.getBoundingClientRect()
    if (row.bottom > viewport.bottom || row.top < viewport.top) {
      list.scrollTop += row.top - viewport.top - 12
    }
  }, [example.id, mode, category, query])

  useEffect(() => {
    const update = () => {
      setLocation(readLocation(window.location.search))
      setMode(new URLSearchParams(window.location.search).get('view') === 'inventory' ? 'inventory' : 'examples')
    }
    window.addEventListener('popstate', update)
    return () => window.removeEventListener('popstate', update)
  }, [])

  function navigate(next: Partial<Location>, view = mode) {
    const selection = { ...params, ...next }
    const url = new URLSearchParams({ ...selection, width: String(selection.width) })
    if (view === 'inventory') url.set('view', 'inventory')
    window.history.pushState(null, '', '?' + url)
    setLocation(selection)
    setMode(view)
  }

  function toggleReview() {
    const updated = reviews.includes(approval) ? reviews.filter(key => key !== approval) : [...reviews, approval]
    setReviews(updated)
    try {
      localStorage.setItem(reviewKey, JSON.stringify(updated))
    } catch {
      // 受限存储环境中，标记在本次会话内有效。
    }
  }

  function updateFinding(id: string, value?: Finding) {
    const updated = { ...findings }
    if (value) updated[id] = value
    else delete updated[id]
    setFindings(updated)
    try {
      localStorage.setItem(findingKey, JSON.stringify(updated))
    } catch {
      // 受限存储环境中，记录在本次会话内有效。
    }
  }

  const needle = query.trim().toLowerCase()
  const filtered = catalog.filter(item => {
    if (category && item.category !== category) return false
    if (!needle) return true
    const usage = getSourceUsage(`src/${normalizeSource(item.source)}`).flatMap(page => page.routes)
    return `${item.name} ${item.id} ${item.description} ${item.source} ${[...item.pages ?? [], ...usage].join(' ')}`.toLowerCase().includes(needle)
  })
  const compared = {
    ...params,
    style: params.compare === 'style' ? params.style === 'orchis' ? 'modern' as const : 'orchis' as const : params.style,
    mode: params.compare === 'mode' ? params.mode === 'dark' ? 'light' as const : 'dark' as const : params.mode,
  }
  return (
    <>
      <header className="wb-header">
        <div className="wb-brand"><Layers3 size={21} /><strong>WebUI 主题组件工作台</strong><small>{inventory.version}</small></div>
        <nav aria-label="工作台视图">
          <button aria-pressed={mode === 'examples'} onClick={() => navigate({}, 'examples')}>组件预览</button>
          <button aria-pressed={mode === 'inventory'} onClick={() => navigate({}, 'inventory')}>页面覆盖</button>
        </nav>
      </header>
      {mode === 'inventory' ? <InventoryView location={params} /> : (
        <div className="wb-layout">
          <aside className="wb-sidebar" aria-label="组件目录">
            <div className="wb-search">
              <Search size={16} />
              <input aria-label="搜索组件" type="search" placeholder="组件、名称或页面路径" value={query} onChange={event => setQuery(event.target.value)} />
            </div>
            <select aria-label="组件分类" value={category} onChange={event => setCategory(event.target.value)}>
              <option value="">全部分类</option>
              {categories.map(category => <option key={category}>{category}</option>)}
            </select>
            <small className="wb-count" role="status">{filtered.length} / {catalog.length} 个组件 · 麦之诗已验收 {reviewed}</small>
            <nav ref={directory} className="wb-directory" aria-label="可独立预览组件">
              {categories.map(group => {
                const items = filtered.filter(item => item.category === group)
                return items.length > 0 && <section key={group}>
                  <h2>{group}</h2>
                  {items.map(item => <a
                    key={item.id}
                    data-preview-states={item.states.map(entry => entry.id).join(',')}
                    href={viewLink(item, params)}
                    aria-current={item.id === example.id ? 'page' : undefined}
                    onClick={event => {
                      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                      event.preventDefault()
                      navigate({ item: item.id, state: item.states[0].id })
                    }}
                  >{item.name}</a>)}
                </section>
              })}
              {filtered.length === 0 && <p className="wb-count">没有匹配的组件</p>}
            </nav>
          </aside>
          <main className="wb-main">
            <div className="wb-intro">
              <h1>{example.name}</h1>
              <p>{example.description}</p>
            </div>
            <div className="wb-options" aria-label="预览设置">
              <label>状态
                <select aria-label="状态" value={state.id} onChange={event => navigate({ state: event.target.value })}>
                  {example.states.map(state => <option key={state.id} value={state.id}>{state.label}</option>)}
                </select>
              </label>
              <label>风格
                <select aria-label="风格" value={params.style} onChange={event => navigate({ style: event.target.value as Location['style'] })}>
                  {Object.entries(themeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>明暗
                <select aria-label="明暗" value={params.mode} onChange={event => navigate({ mode: event.target.value as Location['mode'] })}>
                  <option value="light">浅色</option><option value="dark">深色</option>
                </select>
              </label>
              <label>视口
                <select aria-label="视口" value={params.width} onChange={event => navigate({ width: Number(event.target.value) })}>
                  {Object.entries(viewportPresets).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>缩放
                <select aria-label="缩放" value={zoom} onChange={event => setZoom(Number(event.target.value))}>
                  {[25, 50, 75, 100, 125].map(value => <option key={value} value={value}>{value}%</option>)}
                </select>
              </label>
              <label><span><Columns2 size={13} />对照</span>
                <select aria-label="对照" value={params.compare} onChange={event => navigate({ compare: event.target.value as Location['compare'] })}>
                  <option value="none">关闭</option><option value="style">风格对比</option><option value="mode">深浅对比</option>
                </select>
              </label>
              <button type="button" onClick={() => setRevision(value => value + 1)}><RotateCcw size={14} />重置样例</button>
            </div>
            <div className="wb-panes">
              <PreviewPane params={params} width={params.width} zoom={zoom} revision={revision} />
              {params.compare !== 'none' && <PreviewPane compared params={compared} width={params.width} zoom={zoom} revision={revision} />}
            </div>
            <div className="wb-review">
              <label className="wb-check">
                <input type="checkbox" checked={reviews.includes(approval)} onChange={toggleReview} />
                标记当前状态已检查
              </label>
              <small>按组件、状态、风格、明暗和视口记录</small>
            </div>
            {params.style === 'orchis' && (
              <div className="wb-review-coverage" aria-label="麦之诗验收进度">
                <strong>{status}</strong>
                {!otherThemeItems.has(example.id) && (
                  <>
                    <span>{coverage.done} / {coverage.total} 项已确认 · 浅色与深色 · 手机、桌面、2K、4K</span>
                    {linked && <a href={viewLink(linked, params)}>在 {linked.name} 中验收 ↗</a>}
                    {!!reviewGaps[example.id] && <small>{reviewGaps[example.id]}</small>}
                    {!linked && (
                      <div className="wb-finding">
                        <select aria-label="适配问题" value={finding?.status ?? ''} onChange={event => {
                          const value = event.target.value
                          updateFinding(example.id, value === 'pending' || value === 'partial'
                            ? { status: value, note: finding?.note ?? '' } : undefined)
                        }}>
                          <option value="">无待修问题</option>
                          <option value="pending">待适配</option>
                          <option value="partial">部分适配</option>
                        </select>
                        {finding && <input
                          aria-label="问题记录"
                          placeholder="缺失状态、使用位置或截图路径"
                          value={finding.note}
                          onChange={event => updateFinding(example.id, { ...finding, note: event.target.value })}
                        />}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
            <SourceDetails key={example.id} example={example} />
          </main>
        </div>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
