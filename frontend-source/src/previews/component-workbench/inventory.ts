import snapshot from './inventory.generated.json'

export interface InventoryPage {
  id: string
  routes: string[]
  source: string
  sources: string[]
}

export interface InventorySource {
  source: string
  names: string[]
  kind: 'public' | 'theme' | 'shell' | 'page' | 'shared'
  inline: string[]
  inlineCandidates: { name: string; owner?: string; line: number }[]
  styles: string[]
  review: 'public-example' | 'needs-review'
  fingerprint: string
}

interface Inventory {
  version: string
  pages: InventoryPage[]
  redirects: Record<string, string | null>
  sources: InventorySource[]
  styles: { source: string; fingerprint: string }[]
  styleFingerprint: string
  previewFingerprint: string
}

export const inventory = snapshot as Inventory

function sourceKey(source: string): string {
  return source
    .replaceAll('\\', '/')
    .replace(/^\.\//, '')
    .replace(/^frontend-source\//, '')
    .replace(/^@\//, 'src/')
    .replace(/^(components|routes|host|lib)\//, 'src/$1/')
    .replace(/\.[jt]sx?$/, '')
}

export function getSourceUsage(source: string): InventoryPage[] {
  const key = sourceKey(source)
  return usageBySource.get(key) ?? []
}

const usageBySource = new Map<string, InventoryPage[]>()
for (const page of inventory.pages) {
  const keys = new Set(
    page.sources.flatMap((reference) => {
      const key = sourceKey(reference)
      return key.endsWith('/index') ? [key, key.slice(0, -'/index'.length)] : [key]
    })
  )
  for (const key of keys) {
    const pages = usageBySource.get(key)
    if (pages) pages.push(page)
    else usageBySource.set(key, [page])
  }
}
