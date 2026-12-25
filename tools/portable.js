// Bundle a separate, entirely local copy that can open without a web server.
import { build } from 'vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const result = await build({
  configFile: false,
  mode: 'portable',
  publicDir: false,
  build: { write: false, lib: { entry: 'src/app.js', name: 'KyberForge', formats: ['iife'] } },
})
const chunks = (Array.isArray(result) ? result : [result]).flatMap((b) => b.output)
const js = chunks.find((file) => file.type === 'chunk').code
const css = chunks.find((file) => file.fileName.endsWith('.css')).source
const logo = (await readFile('public/mark.svg')).toString('base64')
const licenses = await readFile('public/licenses.txt', 'utf8')
const page = (await readFile('index.html', 'utf8'))
  .replace(/<link [^>]+>/g, '')
  .replace('/mark.svg', 'data:image/svg+xml;base64,' + logo)
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script type="module".*?<\/script>/,
    () => '<script>' + js.replaceAll('</script', '<\\/script') + '</script>'
  )
  .replace('</body>', () => '<script type="text/plain" id="licenses">' + licenses + '</script></body>')
await mkdir('portable', { recursive: true })
await writeFile('portable/Kyber-Forge.html', page)
