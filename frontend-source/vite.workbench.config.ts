import { realpathSync } from 'node:fs'
import { defineConfig, searchForWorkspaceRoot, type Connect, type Plugin } from 'vite'
import dashboard from './vite.config'

const offlinePreview: Plugin = {
  name: 'offline-component-workbench',
  configureServer(server) {
    server.middlewares.use(restrictEntry)
  },
  configurePreviewServer(server) {
    server.middlewares.use(restrictEntry)
  },
}

const restrictEntry: Connect.NextHandleFunction = (request, response, next) => {
  const url = request.url ?? '/'
  const pathname = url.split(/[?#]/, 1)[0]
  if (pathname === '/' || pathname === '/index.html') {
    response.writeHead(302, { Location: '/component-workbench.html' + url.slice(pathname.length) }).end()
    return
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    response.writeHead(404, { 'Content-Type': 'application/json' }).end('{"error":"Offline component preview"}')
    return
  }
  if (pathname === '/component-preview.html') {
    response.setHeader('Content-Security-Policy', [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "img-src 'self' data: blob:",
      "media-src 'self' blob:",
      "connect-src 'self' ws://127.0.0.1:18116",
      "form-action 'none'",
      "object-src 'none'",
    ].join('; '))
  }
  next()
}

export default defineConfig({
  ...dashboard,
  plugins: [...(dashboard.plugins ?? []), offlinePreview],
  server: {
    host: '127.0.0.1',
    port: 18116,
    strictPort: true,
    watch: dashboard.server?.watch,
    // On Windows node_modules may be a junction outside the project.
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        realpathSync(new URL('./node_modules/katex/dist/fonts', import.meta.url)),
      ],
    },
  },
  preview: { host: '127.0.0.1', port: 18116, strictPort: true },
  build: {
    ...dashboard.build,
    outDir: 'dist-component-workbench',
    rollupOptions: { input: ['component-workbench.html', 'component-preview.html'] },
  },
})
