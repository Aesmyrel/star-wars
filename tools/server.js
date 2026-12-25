import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const root = new URL('../dist/', import.meta.url)
const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
await readFile(new URL('index.html', root))
createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    const { pathname } = new URL(req.url, 'http://localhost')
    const name = pathname === '/' ? 'index.html' : pathname.slice(1)
    if (!/^[a-zA-Z0-9._/-]+$/.test(name) || name.includes('..') || name.startsWith('/'))
      return res.writeHead(404).end()
    const content = await readFile(new URL(name, root))
    res.writeHead(200, {
      'Content-Type': types[extname(name)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : content)
  } catch {
    res.writeHead(404).end('Introuvable')
  }
}).listen(3000, '0.0.0.0', () => console.log('Kyber Forge · http://0.0.0.0:3000'))
