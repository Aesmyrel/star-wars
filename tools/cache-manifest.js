import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const files = []
async function list(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = path.join(dir, entry.name)
    if (entry.isDirectory()) await list(name)
    else if (entry.name !== 'sw.js')
      files.push('/' + path.relative('dist', name).split(path.sep).join('/'))
  }
}
await list('dist')
const source = await readFile('tools/worker.js', 'utf8')
const hash = createHash('sha256').update(source)
for (const file of files.sort()) hash.update(file).update(await readFile('dist' + file))
const version = 'kyber-' + hash.digest('hex').slice(0, 12)
await writeFile(
  'dist/sw.js',
  `const CACHE=${JSON.stringify(version)}, ASSETS=${JSON.stringify(files)};\n${source}`
)
console.log('Offline cache:', version, files.length, 'files')
