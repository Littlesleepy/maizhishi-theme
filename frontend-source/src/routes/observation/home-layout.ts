/**
 * 麦麦观察首页的卡片排法：上排放不随时间变化的卡片，刻线以下是跟着统计周期走的卡片。
 * 用户在编辑态里调整的顺序、宽度和增删都存到本地，下次打开保持。
 */

export const HOME_CARD_IDS = [
  'status',
  'quote',
  'keys',
  'disk',
  'news',
  'usage',
  'cache',
  'models',
  'requests',
  'tokens',
  'pet',
  'quick-chat',
] as const
export type HomeCardId = (typeof HOME_CARD_IDS)[number]
export type HomeLayoutScope = 'builtin' | 'orchis'
export type HomeZone = 'top' | 'stats'
export type HomeCardSpan = 3 | 4 | 6 | 8 | 12

export interface HomeCardSlot {
  id: HomeCardId
  span: HomeCardSpan
}

export interface HomeLayout {
  top: HomeCardSlot[]
  stats: HomeCardSlot[]
  /** 用户在编辑态里移除过桌宠卡片：之后开启桌宠也不再自动放回，可从卡片库手动添加 */
  petDismissed?: boolean
  heroHidden?: boolean
}

/** 每张卡片属于哪一段：统计类卡片只能放在刻线以下，跟着周期拨杆走 */
export const HOME_CARD_ZONE: Record<HomeCardId, HomeZone> = {
  status: 'top',
  quote: 'top',
  keys: 'top',
  disk: 'top',
  news: 'top',
  usage: 'stats',
  cache: 'stats',
  models: 'stats',
  requests: 'stats',
  tokens: 'stats',
  // 桌宠卡片和两张趋势图排在同一行，归到刻线以下
  pet: 'stats',
  'quick-chat': 'top',
}

/** 图表卡片所在的那一行吃掉面板剩余高度 */
export const HOME_TALL_CARDS = new Set<HomeCardId>(['requests', 'tokens', 'pet'])

export const HOME_CARD_SPANS: HomeCardSpan[] = [3, 4, 6, 12]
export const ORCHIS_CARD_SPANS: HomeCardSpan[] = [3, 4, 6, 8, 12]

export function homeCardZone(id: HomeCardId, scope: HomeLayoutScope): HomeZone {
  return scope === 'orchis' && id !== 'status' ? 'stats' : HOME_CARD_ZONE[id]
}

// 默认沿用原来的排布：右上角是资讯；一言不默认展示，从卡片库添加
export const DEFAULT_HOME_LAYOUT: HomeLayout = {
  top: [
    { id: 'status', span: 3 },
    { id: 'keys', span: 3 },
    { id: 'disk', span: 3 },
    { id: 'news', span: 3 },
  ],
  stats: [
    { id: 'usage', span: 6 },
    { id: 'cache', span: 3 },
    { id: 'models', span: 3 },
    { id: 'requests', span: 6 },
    { id: 'tokens', span: 6 },
  ],
}

const ORCHIS_HOME_LAYOUT: HomeLayout = {
  top: [{ id: 'status', span: 3 }],
  stats: [
    { id: 'usage', span: 8 },
    { id: 'keys', span: 4 },
    { id: 'quote', span: 12 },
    { id: 'requests', span: 6 },
    { id: 'tokens', span: 6 },
    { id: 'cache', span: 6 },
    { id: 'models', span: 6 },
    { id: 'disk', span: 6 },
    { id: 'news', span: 6 },
  ],
}

/** Apply the default responsive rows only while the original order and sizes match. */
export function isOrchisDefaultGrid(slots: readonly HomeCardSlot[]): boolean {
  const count = ORCHIS_HOME_LAYOUT.stats.length
  const extra = slots[count]
  if (
    slots.length !== count &&
    !(slots.length === count + 1 && extra?.id === 'pet' && extra.span === 6)
  )
    return false
  return ORCHIS_HOME_LAYOUT.stats.every(
    ({ id, span }, index) => slots[index]?.id === id && slots[index].span === span
  )
}

// Match the reading and keyboard order to the wide arrangement without rewriting saved slots.
const ORCHIS_WIDE_CARD_ORDER: readonly HomeCardId[] = [
  'keys',
  'disk',
  'usage',
  'cache',
  'models',
  'quote',
  'requests',
  'tokens',
  'news',
  'pet',
]

export function orchisWideStatsSlots(slots: readonly HomeCardSlot[]): HomeCardSlot[] {
  return ORCHIS_WIDE_CARD_ORDER.flatMap((id) => slots.filter((slot) => slot.id === id))
}

function defaultLayout(scope: HomeLayoutScope): HomeLayout {
  return cloneLayout(scope === 'orchis' ? ORCHIS_HOME_LAYOUT : DEFAULT_HOME_LAYOUT)
}

const STORAGE_KEYS: Record<HomeLayoutScope, string> = {
  builtin: 'maibot-observation-home-layout',
  orchis: 'maizhishi-observation-home-layout',
}

function cloneLayout(layout: HomeLayout): HomeLayout {
  return {
    top: layout.top.map((slot) => ({ ...slot })),
    stats: layout.stats.map((slot) => ({ ...slot })),
    ...(layout.petDismissed ? { petDismissed: true } : {}),
    ...(layout.heroHidden ? { heroHidden: true } : {}),
  }
}

function isCardId(value: unknown): value is HomeCardId {
  return typeof value === 'string' && (HOME_CARD_IDS as readonly string[]).includes(value)
}

function isSpan(value: unknown, scope: HomeLayoutScope): value is HomeCardSpan {
  return (scope === 'orchis' ? ORCHIS_CARD_SPANS : HOME_CARD_SPANS).some((span) => span === value)
}

function matchesLegacyPetDefault(top: unknown, stats: unknown): boolean {
  const legacy = insertDesktopPetCard(DEFAULT_HOME_LAYOUT)
  const sameSlots = (saved: unknown, expected: HomeCardSlot[]) =>
    Array.isArray(saved) &&
    saved.length === expected.length &&
    expected.every(({ id, span }, index) => saved[index]?.id === id && saved[index]?.span === span)
  return sameSlots(top, legacy.top) && sameSlots(stats, legacy.stats)
}

/** 读本地保存的排法；格式不对、卡片放错段或重复时丢掉对应项，整体读不出来就用默认排法 */
export function loadHomeLayout(scope: HomeLayoutScope = 'builtin'): HomeLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[scope])
    if (!raw) return defaultLayout(scope)
    const parsed = JSON.parse(raw) as Partial<Record<HomeZone, unknown>> & {
      petDismissed?: unknown
      heroHidden?: unknown
    }
    // 旧版首次启用桌宠会保存默认排布。只有这份已知的自动排布跟随新版默认。
    if (
      scope === 'orchis' &&
      parsed.petDismissed !== true &&
      matchesLegacyPetDefault(parsed.top, parsed.stats)
    ) {
      return insertDesktopPetCard(defaultLayout(scope), scope)
    }
    const seen = new Set<HomeCardId>()
    const layout: HomeLayout = {
      top: [],
      stats: [],
      ...(parsed.petDismissed === true ? { petDismissed: true } : {}),
      ...(scope === 'orchis' && parsed.heroHidden === true ? { heroHidden: true } : {}),
    }
    for (const zone of ['top', 'stats'] as const) {
      const list = parsed[zone]
      if (!Array.isArray(list)) continue
      for (const item of list) {
        const { id, span } = (item ?? {}) as { id?: unknown; span?: unknown }
        if (!isCardId(id) || seen.has(id)) continue
        if (id === 'quick-chat' && scope !== 'orchis') continue
        const target = homeCardZone(id, scope)
        // 麦之诗以前分两段保存。合并时按原有的显示顺序迁移每张卡片。
        if (scope === 'builtin' && target !== zone) continue
        seen.add(id)
        layout[target].push({ id, span: isSpan(span, scope) ? span : 3 })
      }
    }
    return layout
  } catch {
    return defaultLayout(scope)
  }
}

export function saveHomeLayout(layout: HomeLayout, scope: HomeLayoutScope = 'builtin'): void {
  try {
    localStorage.setItem(STORAGE_KEYS[scope], JSON.stringify(layout))
  } catch {
    // 存储不可用时只影响下次打开时的排法
  }
}

export function resetHomeLayout(scope: HomeLayoutScope = 'builtin'): HomeLayout {
  try {
    localStorage.removeItem(STORAGE_KEYS[scope])
  } catch {
    // 同上
  }
  return defaultLayout(scope)
}

/** 不在面板上的卡片，给卡片库用；没开桌宠时卡片库里也不提供桌宠卡片 */
export function missingHomeCards(
  layout: HomeLayout,
  petEnabled = false,
  scope: HomeLayoutScope = 'builtin'
): HomeCardId[] {
  const present = new Set([...layout.top, ...layout.stats].map((slot) => slot.id))
  return HOME_CARD_IDS.filter(
    (id) =>
      !present.has(id) &&
      (petEnabled || id !== 'pet') &&
      (scope === 'orchis' || id !== 'quick-chat')
  )
}

/**
 * 开启桌宠后第一次进首页，把桌宠卡片放进图表行：两张趋势图还是默认的各占一半时，
 * 三张卡片各占三分之一；用户改过排法时追加在统计段末尾。已经放过或用户移除过就不动。
 */
export function insertDesktopPetCard(
  layout: HomeLayout,
  scope: HomeLayoutScope = 'builtin'
): HomeLayout {
  if (layout.petDismissed || layout.stats.some((slot) => slot.id === 'pet')) return layout
  const stats = layout.stats.map((slot) => ({ ...slot }))
  const requests = stats.findIndex((slot) => slot.id === 'requests')
  const tokens = stats.findIndex((slot) => slot.id === 'tokens')
  if (
    scope === 'builtin' &&
    requests >= 0 &&
    tokens >= 0 &&
    Math.abs(requests - tokens) === 1 &&
    stats[requests].span === 6 &&
    stats[tokens].span === 6
  ) {
    stats[requests].span = 4
    stats[tokens].span = 4
    stats.splice(Math.max(requests, tokens) + 1, 0, { id: 'pet', span: 4 })
  } else {
    stats.push({ id: 'pet', span: scope === 'orchis' ? 6 : 3 })
  }
  return { ...layout, stats }
}

/**
 * 实际摆在面板上的统计段：桌宠关闭时去掉桌宠卡片，
 * 自动排成三分之一的两张趋势图恢复各占一半，不留空位。
 */
export function visibleStatsSlots(layout: HomeLayout, petEnabled: boolean): HomeCardSlot[] {
  const pet = layout.stats.find((slot) => slot.id === 'pet')
  if (petEnabled || !pet) return layout.stats
  const autoThirds =
    pet.span === 4 &&
    layout.stats.filter(
      (slot) => (slot.id === 'requests' || slot.id === 'tokens') && slot.span === 4
    ).length === 2
  return layout.stats
    .filter((slot) => slot.id !== 'pet')
    .map((slot) =>
      autoThirds && (slot.id === 'requests' || slot.id === 'tokens') ? { ...slot, span: 6 } : slot
    )
}

/**
 * 按 12 列从左到右装行，算出 grid-template-rows：普通行用 rowHeight 作最小高度并按内容撑开，
 * 有图表的行吃掉剩余高度。行高本身用 CSS 变量，宽 / 中尺寸各自给值。
 */
export function homeGridRows(slots: HomeCardSlot[], rowHeight: string, tallHeight: string): string {
  const rows: boolean[] = []
  let used = 12
  for (const slot of slots) {
    if (used + slot.span > 12) {
      rows.push(false)
      used = 0
    }
    used += slot.span
    if (HOME_TALL_CARDS.has(slot.id)) rows[rows.length - 1] = true
  }
  return rows
    .map((tall) => (tall ? `minmax(${tallHeight}, 1fr)` : `minmax(${rowHeight}, auto)`))
    .join(' ')
}
