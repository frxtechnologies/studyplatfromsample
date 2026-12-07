/**
 * Renders every sample paper document to public/papers/*.pdf from the same
 * layout the in-app viewer uses, by printing /print/:paper/:doc with a headless
 * Chromium browser (Edge or Chrome). Run `npm run papers` after editing a paper.
 */
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { build, createServer, preview } from 'vite'

const run = promisify(execFile)
const root = fileURLToPath(new URL('..', import.meta.url))
const out = join(root, 'public', 'papers')

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!browser) throw new Error('No Chromium browser found. Set BROWSER_PATH.')

// Read the paper list and page counts through Vite so TypeScript and aliases work.
const loader = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] } })
const { SAMPLE_PAPERS } = await loader.ssrLoadModule('/src/data/papers/index.ts')
const { paperPages } = await loader.ssrLoadModule('/src/components/academic/PaperDocument.tsx')
const jobs = SAMPLE_PAPERS.flatMap((paper) =>
  paper.docTypes.map((doc) => ({ id: paper.id, doc, pages: paperPages(paper, doc).length })),
)
await loader.close()

await build({ root, logLevel: 'error' })
const server = await preview({ root, logLevel: 'error', preview: { port: 5309, strictPort: false } })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')

mkdirSync(out, { recursive: true })
const profile = mkdtempSync(join(tmpdir(), 'parhai-print-'))
const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, '--virtual-time-budget=15000']
const options = { timeout: 90_000, maxBuffer: 32 * 1024 * 1024 }
let failures = 0

for (const { id, doc, pages } of jobs) {
  const file = join(out, `${id}-${doc}.pdf`)
  const url = `${base}/print/${id}/${doc}`
  rmSync(file, { force: true })

  const { stdout } = await run(browser, [...flags, '--dump-dom', url], options)
  const overflow = stdout.match(/data-overflow="([^"]*)"/)?.[1]

  await run(browser, [...flags, '--no-pdf-header-footer', `--print-to-pdf=${file}`, url], options)
  for (let i = 0; i < 50 && !existsSync(file); i++) await new Promise((r) => setTimeout(r, 200))

  const printed = existsSync(file) ? (readFileSync(file, 'latin1').match(/\/Type\s*\/Page(?![s\w])/g)?.length ?? 0) : 0
  const problems = [
    !existsSync(file) && 'not written',
    printed !== pages && `expected ${pages} pages, printed ${printed}`,
    overflow === undefined && 'overflow check did not run',
    overflow && `content clipped on page ${overflow}`,
  ].filter(Boolean)
  failures += problems.length ? 1 : 0
  console.log(`${problems.length ? '✗' : '✓'} ${id}-${doc}.pdf  ${printed} pages  ${existsSync(file) ? Math.round(statSync(file).size / 1024) : 0} KB  ${problems.join('; ')}`)
}

server.httpServer.close()
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
console.log(`${jobs.length - failures}/${jobs.length} documents are good.`)
process.exit(failures ? 1 : 0)
