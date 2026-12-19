import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const frontend = fileURLToPath(new URL('../', import.meta.url))
const baseline = path.join(frontend, 'src/previews/component-workbench/inventory.generated.json')
const extensions = ['.ts', '.tsx', '.js', '.jsx']
const nativeControls = new Set([
  'a', 'aside', 'button', 'canvas', 'details', 'dialog', 'fieldset', 'figure',
  'form', 'header', 'img', 'input', 'meter', 'nav', 'output', 'progress',
  'section', 'select', 'summary', 'table', 'textarea', 'video',
])
const shellAreas = {
  'app-shell': 'src/main.tsx',
  'protected-shell': 'src/components/app-shell.tsx',
  'observation-shell': 'src/components/observation-layout/ObservationLayout.tsx',
  'electron-shell': 'src/components/electron/electron-shell.tsx',
  'router-feedback': 'src/components/route-pending-fallback.tsx',
}

function filesUnder(directory) {
  return readdirSync(path.join(frontend, directory), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '__tests__' || entry.name === '__mocks__' || entry.name === 'previews') return []
    const location = path.posix.join(directory, entry.name)
    if (entry.isDirectory()) return filesUnder(location)
    return /\.(?:[jt]sx?|css)$/.test(entry.name) &&
      !/\.(?:test|spec|d)\.[jt]sx?$/.test(entry.name)
      ? [location]
      : []
  })
}

function sorted(values) {
  return [...new Set(values)].sort()
}

function readSource(source) {
  return readFileSync(path.join(frontend, source), 'utf8').replace(/\r\n/g, '\n')
}

function fingerprint(content) {
  return createHash('sha256').update(content).digest('hex')
}

function walk(node, visit) {
  visit(node)
  ts.forEachChild(node, (child) => walk(child, visit))
}

function property(object, name) {
  if (!object || !ts.isObjectLiteralExpression(object)) return undefined
  return object.properties.find((entry) =>
    ts.isPropertyAssignment(entry) && entry.name.getText().replace(/^['"]|['"]$/g, '') === name
  )?.initializer
}

function resolveSource(from, request, files) {
  const base = request.startsWith('@/')
    ? path.posix.join('src', request.slice(2))
    : request.startsWith('.')
      ? path.posix.join(path.posix.dirname(from), request)
      : undefined
  if (!base) return undefined
  if (files.has(base)) return base
  return [
    ...extensions.map((extension) => `${base}${extension}`),
    ...extensions.map((extension) => `${base}/index${extension}`),
  ].find((file) => files.has(file))
}

function runtimeImport(statement) {
  const clause = statement.importClause
  if (!clause) return true
  if (clause.isTypeOnly) return false
  if (clause.name || !clause.namedBindings || ts.isNamespaceImport(clause.namedBindings)) return true
  return clause.namedBindings.elements.some((binding) => !binding.isTypeOnly)
}

function importedNames(statement) {
  const clause = statement.importClause
  if (!clause) return []
  const names = clause.name ? [clause.name.text] : []
  if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    names.push(...clause.namedBindings.elements.filter((binding) => !binding.isTypeOnly).map((binding) => binding.name.text))
  }
  return names
}

function getLocalName(node) {
  for (let current = node.parent; current; current = current.parent) {
    if ((ts.isFunctionDeclaration(current) || ts.isVariableDeclaration(current)) &&
        current.name && ts.isIdentifier(current.name) && /^[A-Z]/.test(current.name.text)) {
      return current.name.text
    }
  }
  return undefined
}

function analyze(source, files) {
  const content = readSource(source)
  const ast = ts.createSourceFile(source, content, ts.ScriptTarget.Latest, true)
  const imports = new Map()
  const dependencies = new Set()
  const styles = new Set()
  const names = new Set()
  const inline = new Set()
  const inlineCandidates = []
  let visual = false

  function addDependency(specifier) {
    if (!specifier || !ts.isStringLiteralLike(specifier)) return undefined
    const location = resolveSource(source, specifier.text, files)
    if (location?.endsWith('.css')) styles.add(location)
    else if (location) dependencies.add(location)
    return location
  }

  walk(ast, (node) => {
    if (ts.isImportDeclaration(node) && runtimeImport(node)) {
      const location = addDependency(node.moduleSpecifier)
      if (location) importedNames(node).forEach((name) => imports.set(name, location))
    }
    if (ts.isExportDeclaration(node) && !node.isTypeOnly &&
        (!node.exportClause || !ts.isNamedExports(node.exportClause) ||
          node.exportClause.elements.some((element) => !element.isTypeOnly))) {
      addDependency(node.moduleSpecifier)
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      addDependency(node.arguments[0])
    }
    if (ts.isCallExpression(node) && /(?:^|\.)createElement$/.test(node.expression.getText())) {
      visual = true
      const owner = getLocalName(node)
      if (owner) names.add(owner)
    }
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return

    visual = true
    const owner = getLocalName(node)
    if (owner) names.add(owner)
    const tag = node.tagName.getText()
    const isNativeControl = nativeControls.has(tag)
    const attributes = node.attributes.properties.filter(ts.isJsxAttribute)
    const role = attributes.find((attribute) => attribute.name.getText() === 'role')?.initializer
    const themeMarker = attributes.find((attribute) =>
      /^data-(?:dashboard|orchis|maizhishi)-/.test(attribute.name.getText())
    )?.name.getText()
    const semanticTag = /^[a-z][a-zA-Z0-9-]*$/.test(tag) && (themeMarker || role && ts.isStringLiteral(role))
    if (!isNativeControl && !semanticTag) return

    const name = role && ts.isStringLiteral(role) ? `${tag}[role=${role.text}]` : themeMarker ? `${tag}[${themeMarker}]` : tag
    inline.add(name)
    inlineCandidates.push({
      name,
      ...(owner ? { owner } : {}),
      line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1,
    })
  })
  return { ast, imports, dependencies, styles, names, inline, inlineCandidates, visual, fingerprint: fingerprint(content) }
}

function routeSource(component, router, files) {
  let source
  const resolveName = (name) => router.imports.get(name.split('.')[0])
  walk(component, (node) => {
    if (source) return
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const request = node.arguments[0]
      if (request && ts.isStringLiteralLike(request)) {
        source = resolveSource('src/router.tsx', request.text, files)
      }
    } else if (ts.isIdentifier(node) && node === component) {
      source = resolveName(node.text)
    } else if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      source = resolveName(node.tagName.getText())
    }
  })
  return source
}

function findRedirect(beforeLoad) {
  let target = null
  if (!beforeLoad) return target
  walk(beforeLoad, (node) => {
    if (target || !ts.isCallExpression(node) || node.expression.getText() !== 'redirect') return
    const value = property(node.arguments[0], 'to') ?? property(node.arguments[0], 'href')
    if (value && ts.isStringLiteralLike(value)) target = value.text
  })
  return target
}

function scanRoutes(router, files) {
  const routes = new Map()
  walk(router.ast, (node) => {
    if (!ts.isVariableDeclaration(node) || !ts.isIdentifier(node.name)) return
    const call = node.initializer
    if (!call || !ts.isCallExpression(call) || call.expression.getText() !== 'createRoute') return
    const config = call.arguments[0]
    const routePath = property(config, 'path')
    const component = property(config, 'component')
    const parent = property(config, 'getParentRoute')
    routes.set(node.name.text, {
      segment: routePath && ts.isStringLiteralLike(routePath) ? routePath.text : undefined,
      parent: parent && ts.isArrowFunction(parent) && ts.isIdentifier(parent.body) ? parent.body.text : undefined,
      component,
      beforeLoad: property(config, 'beforeLoad'),
    })
  })

  function fullPath(route) {
    const parent = routes.get(route.parent)
    const prefix = parent ? fullPath(parent) : '/'
    if (!route.segment) return prefix
    return route.segment === '*' ? '*' : path.posix.join(prefix, route.segment)
  }

  const pages = new Map()
  const redirects = {}
  for (const [id, route] of routes) {
    if (route.segment === undefined) continue
    const url = fullPath(route)
    if (!route.component) {
      redirects[url] = findRedirect(route.beforeLoad)
      continue
    }
    const source = routeSource(route.component, router, files)
    if (!source) throw new Error(`Could not locate the WebUI renderer for ${id} (${url}). Update the route scanner.`)
    const existing = pages.get(source)
    if (existing) existing.routes.push(url)
    else pages.set(source, { id, routes: [url], source })
  }
  return { pages: [...pages.values()], redirects }
}

function sourceKind(source) {
  if (source.startsWith('src/components/ui/')) return 'public'
  if (source.startsWith('src/components/orchis/')) return 'theme'
  if (source.startsWith('src/routes/')) return 'page'
  if (/^src\/(?:main\.tsx|host\/|components\/(?:layout\/|observation-layout\/|electron\/|app-shell\.tsx))/.test(source)) {
    return 'shell'
  }
  return 'shared'
}

function collectPageSources(source, modules, visualSources) {
  const visited = new Set()
  function visit(location) {
    if (visited.has(location) || location === 'src/router.tsx' || location === 'src/main.tsx' && location !== source) return
    visited.add(location)
    modules.get(location)?.dependencies.forEach(visit)
  }
  visit(source)
  return [...visited].filter((file) => visualSources.has(file)).sort()
}

export function scanInventory() {
  const files = new Set(filesUnder('src').sort())
  const modules = new Map()
  const styles = []
  for (const source of files) {
    if (source.endsWith('.css')) {
      styles.push({ source, fingerprint: fingerprint(readSource(source)) })
    } else {
      modules.set(source, analyze(source, files))
    }
  }
  const { pages, redirects } = scanRoutes(modules.get('src/router.tsx'), files)
  for (const [id, source] of Object.entries(shellAreas)) {
    if (!modules.has(source)) throw new Error(`Update the shell inventory. ${source} is missing.`)
    pages.push({ id, routes: [], source })
  }

  const galleryFiles = new Set()
  const gallerySources = []
  for (const [location, module] of modules) {
    if (!/^src\/routes\/settings\/component-gallery(?:-|\.)/.test(location)) continue
    gallerySources.push(location)
    walk(module.ast, (node) => {
      if (ts.isPropertyAssignment(node) && node.name.getText() === 'file' && ts.isStringLiteralLike(node.initializer)) {
        galleryFiles.add(node.initializer.text)
      }
    })
  }

  const sources = []
  for (const [source, module] of modules) {
    const kind = sourceKind(source)
    if (!module.visual && kind !== 'public') continue
    const name = path.posix.basename(source, path.posix.extname(source))
    sources.push({
      source,
      names: sorted(module.names),
      kind,
      inline: sorted(module.inline),
      inlineCandidates: module.inlineCandidates,
      styles: sorted(module.styles),
      review: kind === 'public' && galleryFiles.has(name) ? 'public-example' : 'needs-review',
      fingerprint: module.fingerprint,
    })
  }
  const visualSources = new Set(sources.map(({ source }) => source))
  const version = JSON.parse(readSource('package.json')).version
  const pageEntries = []
  for (const page of pages) {
    const dependencies = collectPageSources(page.source, modules, visualSources)
    if (dependencies.length === 0 && page.routes.length > 0) {
      // A renderer can redirect using a navigation hook and emit no UI.
      page.routes.forEach((route) => { redirects[route] = null })
    } else {
      pageEntries.push({ ...page, routes: sorted(page.routes), sources: dependencies })
    }
  }
  return {
    version,
    pages: pageEntries,
    redirects,
    sources,
    styles,
    styleFingerprint: fingerprint(JSON.stringify(styles)),
    previewFingerprint: fingerprint(JSON.stringify(
      [...gallerySources, ...filesUnder('src/previews')].sort()
        .map(source => [source, fingerprint(readSource(source))]),
    )),
  }
}

function serialize(inventory) {
  const fields = Object.entries(inventory).map(([key, value]) => {
    const serialized = Array.isArray(value)
      ? `[\n${value.map((entry) => `    ${JSON.stringify(entry)}`).join(',\n')}\n  ]`
      : JSON.stringify(value)
    return `  ${JSON.stringify(key)}: ${serialized}`
  })
  return `{\n${fields.join(',\n')}\n}\n`
}

function describeChanges(previous, next) {
  const results = []
  if (previous.version !== next.version) results.push(`Dashboard ${previous.version} → ${next.version}`)
  for (const field of ['pages', 'sources', 'styles']) {
    const key = field === 'pages' ? 'id' : 'source'
    const before = new Map(previous[field].map((entry) => [entry[key], JSON.stringify(entry)]))
    const after = new Map(next[field].map((entry) => [entry[key], JSON.stringify(entry)]))
    for (const name of sorted([...before.keys(), ...after.keys()])) {
      if (!before.has(name)) results.push(`+ ${field}: ${name}`)
      else if (!after.has(name)) results.push(`- ${field}: ${name}`)
      else if (before.get(name) !== after.get(name)) results.push(`~ ${field}: ${name}`)
    }
  }
  for (const route of sorted([...Object.keys(previous.redirects), ...Object.keys(next.redirects)])) {
    if (!(route in previous.redirects)) results.push(`+ redirects: ${route}`)
    else if (!(route in next.redirects)) results.push(`- redirects: ${route}`)
    else if (previous.redirects[route] !== next.redirects[route]) results.push(`~ redirects: ${route}`)
  }
  if (previous.previewFingerprint !== next.previewFingerprint) results.push('~ preview: catalog')
  return results
}

function run(args) {
  const [mode, diffFrom] = args
  if (args.length && !(mode === '--check' && args.length === 1) && !(mode === '--diff' && args.length === 2)) {
    throw new Error('Usage: node scripts/component-inventory.mjs [--check | --diff <old-inventory.json>]')
  }

  const next = scanInventory()
  const totals = `Dashboard ${next.version} · ${next.sources.length} UI modules · ${next.pages.length} areas · ${next.styles.length} stylesheets`
  if (mode) {
    const previous = JSON.parse(readFileSync(diffFrom ?? baseline, 'utf8'))
    const changes = describeChanges(previous, next)
    console.log(changes.length ? changes.join('\n') : `Inventory matches. ${totals}`)
    if (mode === '--check' && changes.length) {
      console.error('Regenerate with node scripts/component-inventory.mjs and review the changes.')
      process.exitCode = 1
    }
    return
  }
  mkdirSync(path.dirname(baseline), { recursive: true })
  writeFileSync(baseline, serialize(next))
  console.log(totals)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run(process.argv.slice(2))
}
