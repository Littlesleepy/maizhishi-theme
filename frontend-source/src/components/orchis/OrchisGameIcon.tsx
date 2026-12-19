import type { ComponentType } from 'react'

const assets = '/themes/orchis/native/assets'
const icons: Record<string, string> = {
  '/': 'hd/glyph-home.png',
  '/manage': 'observation/icon_other_resource.png',
  '/config/bot': 'hd/utx_icon_class_nemesis.png',
  '/config/model': 'hd/glyph-card.png',
  '/adapter-management': 'hd/utx_ic_link_card.png',
  '/resource/learning': 'hd/glyph-solo.png',
  '/resource/knowledge-base': 'observation/utx_ic_desc.png',
  '/plugin-config': 'hd/utx_ic_puzzle.png',
  '/plugins': 'hd/glyph-shop.png',
  '/config/prompts': 'hd/utx_ic_input.png',
  '/data-transfer': 'observation/icon_other_data_collection.png',
  '/logs': 'hd/utx_ic_log.png',
  '/statistics': 'observation/icon_other_data_collection.png',
  '/chat': 'hd/utx_ic_mtv_message.png',
  '/reasoning-process': 'observation/utx_ic_deckcheck.png',
  '/settings': 'observation/icon_other_config.png',
  'settings:bots': 'hd/utx_icon_class_nemesis.png',
  'settings:appearance': 'hd/glyph-card.png',
  'settings:other': 'observation/icon_other_resource.png',
  'settings:about': 'hd/utx_ic_information.png',
  'models:tasks': 'observation/utx_ic_deckcheck.png',
  'learning:expression': 'hd/utx_ic_mtv_message.png',
  'learning:jargon': 'observation/icon_other_help.png',
  'learning:emoji': 'workspace/utx_ic_battle_stamp.png',
  'logs:statistics': 'observation/icon_other_data_collection.png',
  'route:logs:replyer': 'observation/icon_other_replay.png',
  'route:settings-local-cache': 'observation/icon_other_resource.png',
  'route:resources': 'observation/icon_other_resource.png',
  'action:restart': 'hd/utx_ic_change.png',
  'action:expression-review': 'observation/utx_ic_deckcheck.png',
  'external:docs': 'observation/icon_other_help.png',
  search: 'observation/utx_ic_search.png',
  refresh: 'hd/utx_ic_change.png',
  'sidebar-collapse': 'wb/utx_ic_tab_arrow_off.png',
  'section-disclosure': 'observation/utx_ic_arrow_down.png',
  'bot-switch': 'hd/utx_ic_change.png',
  'sidebar-update': 'observation/utx_ic_arrow_up.png',
}

const flatIcons = new Set([
  'hd/utx_ic_change.png',
  'observation/utx_ic_arrow_down.png',
  'observation/utx_ic_arrow_up.png',
  'observation/utx_ic_search.png',
  'wb/utx_ic_tab_arrow_off.png',
])

const shadedIcons = new Set([
  'hd/utx_ic_input.png',
  'observation/icon_other_config.png',
  'observation/icon_other_data_collection.png',
  'observation/icon_other_help.png',
  'observation/icon_other_resource.png',
  'observation/utx_ic_deckcheck.png',
])

export function getOrchisIconTone(path: string) {
  if (path.startsWith('hd/glyph-') || flatIcons.has(path)) return 'flat'
  return shadedIcons.has(path) ? 'shaded' : 'material'
}

export function OrchisGameIcon({
  name, href, fallback: Fallback, className,
}: {
  name: string
  href?: string
  fallback?: ComponentType<{ className?: string }>
  className?: string
}) {
  const path = icons[name] ?? (href ? icons[href.split(/[?#]/, 1)[0]] : undefined)
  if (!path) return Fallback ? <Fallback className={className} data-orchis-icon-tone="line" aria-hidden="true" /> : null
  return <img data-orchis-game-icon="" data-orchis-icon-tone={getOrchisIconTone(path)} className={className} src={`${assets}/${path}`} alt="" />
}
