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
