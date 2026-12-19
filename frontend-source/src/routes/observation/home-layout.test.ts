import { beforeEach, describe, expect, it } from 'vitest'

import { desktopPetCardState, type DesktopPetStatus } from '@/lib/desktop-pet-api'

import {
  DEFAULT_HOME_LAYOUT,
  insertDesktopPetCard,
  loadHomeLayout,
  missingHomeCards,
  resetHomeLayout,
  saveHomeLayout,
  visibleStatsSlots,
  type HomeLayout,
} from './home-layout'

describe('麦之诗观察布局', () => {
  beforeEach(() => localStorage.clear())

  it('独立保存卡片宽度、排序、显隐和重置', () => {
    const builtin = defaultLayout()
    builtin.top = [{ id: 'news', span: 12 }]
    saveHomeLayout(builtin)
    const orchis: HomeLayout = {
      top: [{ id: 'status', span: 6 }],
      stats: [
        { id: 'quick-chat', span: 6 },
        { id: 'usage', span: 8 },
      ],
    }
    saveHomeLayout(orchis, 'orchis')
    expect(loadHomeLayout('orchis')).toEqual(orchis)
    expect(loadHomeLayout()).toEqual(builtin)
    expect(resetHomeLayout('orchis').stats.slice(0, 5)).toEqual([
      { id: 'usage', span: 8 },
      { id: 'keys', span: 4 },
      { id: 'quote', span: 12 },
      { id: 'requests', span: 6 },
      { id: 'tokens', span: 6 },
    ])
    expect(loadHomeLayout()).toEqual(builtin)
  })

  it('迁移旧版卡片时保留顺序、宽度、隐藏状态与桌宠选择', () => {
    saveHomeLayout(
      {
        top: [
          { id: 'disk', span: 12 },
          { id: 'quick-chat', span: 6 },
        ],
        stats: [
          { id: 'tokens', span: 4 },
          { id: 'usage', span: 6 },
        ],
        petDismissed: true,
      },
      'orchis'
    )
    expect(loadHomeLayout('orchis')).toEqual({
      top: [],
      stats: [
        { id: 'disk', span: 12 },
        { id: 'quick-chat', span: 6 },
        { id: 'tokens', span: 4 },
        { id: 'usage', span: 6 },
      ],
      petDismissed: true,
    })
  })

  it('旧版自动保存的桌宠排布使用方案 B 默认顺序并保留桌宠', () => {
    saveHomeLayout(insertDesktopPetCard(DEFAULT_HOME_LAYOUT), 'orchis')
    const migrated = loadHomeLayout('orchis')
    expect(migrated.stats.map(({ id }) => id)).toEqual([
      'usage',
      'keys',
      'quote',
      'requests',
      'tokens',
      'cache',
      'models',
      'disk',
      'news',
      'pet',
    ])
    expect(
      migrated.stats
        .filter(({ id }) => id === 'requests' || id === 'tokens')
        .map(({ span }) => span)
    ).toEqual([6, 6])
  })

  it('即时对话只出现在麦之诗的卡片库', () => {
    expect(missingHomeCards(defaultLayout(), false, 'orchis')).toContain('quick-chat')
    expect(missingHomeCards(defaultLayout())).not.toContain('quick-chat')
  })
})

describe('主题配置隔离', () => {
  it('隐藏立绘和移除桌宠分别持久化，重置不触碰原版', () => {
    localStorage.clear()
    const builtin = defaultLayout()
    saveHomeLayout(builtin)
    const layout = { ...loadHomeLayout('orchis'), heroHidden: true, petDismissed: true }
    saveHomeLayout(layout, 'orchis')
    expect(loadHomeLayout('orchis')).toEqual(layout)
    expect(insertDesktopPetCard(layout, 'orchis')).toEqual(layout)
    expect(resetHomeLayout('orchis').heroHidden).toBeFalsy()
    expect(loadHomeLayout()).toEqual(builtin)
  })
})

function defaultLayout(): HomeLayout {
  return JSON.parse(JSON.stringify(DEFAULT_HOME_LAYOUT)) as HomeLayout
}

describe('首页桌宠卡片排法', () => {
  beforeEach(() => localStorage.clear())

  it('默认排法下三张卡片各占三分之一，桌宠排在 Token 消耗后面', () => {
    const next = insertDesktopPetCard(defaultLayout())
    expect(next.stats.slice(-3)).toEqual([
      { id: 'requests', span: 4 },
      { id: 'tokens', span: 4 },
      { id: 'pet', span: 4 },
    ])
  })

  it('用户改过趋势图宽度时只追加到统计段末尾', () => {
    const layout = defaultLayout()
    layout.stats = layout.stats.map((slot) => (slot.id === 'tokens' ? { ...slot, span: 12 } : slot))
    const next = insertDesktopPetCard(layout)
    expect(next.stats.find((slot) => slot.id === 'tokens')?.span).toBe(12)
    expect(next.stats.at(-1)).toEqual({ id: 'pet', span: 3 })
  })

  it('已经放过或用户移除过时不再自动放回', () => {
    const inserted = insertDesktopPetCard(defaultLayout())
    expect(insertDesktopPetCard(inserted)).toBe(inserted)
    const dismissed = { ...defaultLayout(), petDismissed: true }
    expect(insertDesktopPetCard(dismissed)).toBe(dismissed)
  })

  it('桌宠关闭时隐藏卡片，自动排成三分之一的趋势图恢复各占一半', () => {
    const inserted = insertDesktopPetCard(defaultLayout())
    expect(visibleStatsSlots(inserted, true)).toBe(inserted.stats)
    const hidden = visibleStatsSlots(inserted, false)
    expect(hidden.some((slot) => slot.id === 'pet')).toBe(false)
    expect(hidden.slice(-2)).toEqual([
      { id: 'requests', span: 6 },
      { id: 'tokens', span: 6 },
    ])
  })

  it('没开桌宠时卡片库里不提供桌宠卡片', () => {
    expect(missingHomeCards(defaultLayout(), false)).not.toContain('pet')
    expect(missingHomeCards(defaultLayout(), true)).toContain('pet')
  })

  it('保存和读取时保留三分之一宽度与「已移除」标记', () => {
    saveHomeLayout({ ...insertDesktopPetCard(defaultLayout()), petDismissed: true })
    const loaded = loadHomeLayout()
    expect(loaded.petDismissed).toBe(true)
    expect(loaded.stats.find((slot) => slot.id === 'pet')?.span).toBe(4)
  })
})

describe('桌宠卡片状态', () => {
  const base: DesktopPetStatus = {
    enabled: true,
    supported: true,
    running: true,
    mode: 'local',
    ready: true,
    visible: true,
    error: '',
    skin_id: 'builtin',
    thinking: false,
    bubble: '',
    todos: { pending: 0, items: [] },
  }

  it.each([
    [{}, 'idle'],
    [{ thinking: true }, 'thinking'],
    [{ visible: false }, 'hidden'],
    [{ ready: false }, 'starting'],
    [{ mode: 'remote', running: false, ready: false }, 'waiting'],
    [{ running: false, ready: false, error: '启动失败' }, 'error'],
    [{ error: '快捷键冲突' }, 'idle'],
    [{ supported: false, ready: false }, 'error'],
  ] as const)('%o → %s', (patch, expected) => {
    expect(desktopPetCardState({ ...base, ...patch } as DesktopPetStatus)).toBe(expected)
  })
})
