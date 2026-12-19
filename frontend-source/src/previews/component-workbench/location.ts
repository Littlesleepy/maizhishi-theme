import { DASHBOARD_STYLES, type DashboardStyle } from '@/lib/theme/tokens'

export const themeLabels: Record<DashboardStyle, string> = {
  modern: '现代',
  'future-retro': '未来复古',
  millennium: '千禧',
  orchis: '麦之诗',
}

export const viewportPresets = {
  0: '自适应',
  320: '小屏 · 320',
  390: '手机 · 390',
  768: '平板 · 768',
  843: '平板 · 843',
  1023: '窄屏 · 1023',
  1024: '桌面 · 1024',
  1440: '桌面 · 1440',
  1920: '全高清 · 1920',
  2560: '2K · 2560',
  3840: '4K · 3840',
}

export type PreviewLocation = {
  item: string
  state: string
  style: DashboardStyle
  mode: 'light' | 'dark'
}

export function readLocation(search: string) {
  const params = new URLSearchParams(search)
  const style = DASHBOARD_STYLES.find(candidate => candidate === params.get('style')) ?? 'orchis'
  const width = Number(params.get('width'))
  const compare = params.get('compare')
  return {
    item: params.get('item') || 'button',
    state: params.get('state') || '',
    style,
    mode: params.get('mode') === 'dark' ? 'dark' as const : 'light' as const,
    width: Object.hasOwn(viewportPresets, width) ? width : 0,
    compare: compare === 'mode' || compare === 'style' ? compare : 'none' as const,
  }
}

export function previewUrl({ item, state, style, mode }: PreviewLocation) {
  return './component-preview.html?' + new URLSearchParams({ item, state, style, mode })
}
