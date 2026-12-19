import assert from 'node:assert/strict'
import test from 'node:test'
import { scanInventory } from './component-inventory.mjs'

test('discovers lazy routes, shared page variants, shell and inline controls', () => {
  const inventory = scanInventory()
  const pages = new Map(inventory.pages.map((page) => [page.id, page]))
  const sources = new Map(inventory.sources.map((entry) => [entry.source, entry]))

  assert.ok(pages.get('indexRoute').sources.includes('src/routes/observation/ObservationHome.tsx'))
  assert.ok(pages.get('indexRoute').sources.includes('src/routes/home/OnlineStatusFlipCard.tsx'))
  assert.ok(pages.get('pluginsRoute').sources.includes('src/routes/plugins/PluginCard.tsx'))
  assert.ok(pages.get('pluginConfigRoute').routes.includes('/adapter-management'))
  assert.ok(pages.get('observation-shell').sources.includes('src/components/observation-layout/ObservationSidebar.tsx'))
  assert.ok(pages.get('electron-shell').sources.includes('src/components/electron/BackendSetupWizard.tsx'))
  assert.equal(inventory.redirects['/resource/emoji'], '/resource/learning')
  assert.equal(inventory.redirects['/plugin-mirrors'], null)
  assert.deepEqual(sources.get('src/components/ui/button.tsx')?.names, ['Button'])
  assert.ok(sources.get('src/routes/home/OnlineStatusFlipCard.tsx')?.inline.includes('button'))
  assert.equal(sources.get('src/routes/home/OnlineStatusFlipCard.tsx')?.review, 'needs-review')
  assert.ok(inventory.styles.some((entry) => entry.source === 'src/styles/orchis-observation.css'))
  assert.ok(inventory.sources.every((entry) => !entry.source.includes('/previews/') && !entry.source.includes('.test.')))
})
