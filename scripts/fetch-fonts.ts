/**
 * Downloads the site's Google Fonts into lib/font-data/, once, so the build
 * never fetches them: next/font/google downloads on every build, and when
 * Google was slow or unreachable from CI the whole build failed.
 *
 * Asks Google's CSS API for the same families, weights and subsets
 * lib/fonts.ts used to request, keeps the subsets the site needs, and
 * prints each file's unicode-range for lib/fonts.ts. Rerun only to update
 * the fonts:
 *
 *   npx tsx scripts/fetch-fonts.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = join(__dirname, '../lib/font-data')

const FAMILIES = [
  { family: 'Inter', file: 'inter', weights: '400;500;600;700', subsets: ['latin', 'latin-ext'] },
  { family: 'Bricolage Grotesque', file: 'bricolage', weights: '400;500;600;700', subsets: ['latin', 'latin-ext'] },
  { family: 'Noto Nastaliq Urdu', file: 'nastaliq', weights: '400;600', subsets: ['arabic'] },
]

// A current Chrome user agent, so Google answers with woff2 files.
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

async function main() {
  mkdirSync(OUT, { recursive: true })
  for (const { family, file, weights, subsets } of FAMILIES) {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weights}&display=swap`
    const css = await (await fetch(url, { headers: { 'user-agent': UA } })).text()
    // Each block is preceded by a /* subset */ comment.
    const blocks = [...css.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face\s*{([^}]*)}/g)]
    const seen = new Map<string, { src: string; range: string }>()
    for (const [, subset, body] of blocks) {
      if (!subsets.includes(subset)) continue
      const src = body.match(/url\((https:[^)]+\.woff2)\)/)?.[1]
      const range = body.match(/unicode-range:\s*([^;]+);/)?.[1].trim()
      if (!src || !range) throw new Error(`${family} ${subset}: no woff2 url or unicode-range`)
      const known = seen.get(subset)
      // Variable fonts list one file under every weight; a static font would not.
      if (known && known.src !== src) throw new Error(`${family} ${subset}: one file per weight, not a variable font`)
      seen.set(subset, { src, range })
    }
    for (const subset of subsets) {
      const entry = seen.get(subset)
      if (!entry) throw new Error(`${family}: Google returned no ${subset} subset`)
      const bytes = Buffer.from(await (await fetch(entry.src)).arrayBuffer())
      const name = `${file}-${subset}.woff2`
      writeFileSync(join(OUT, name), bytes)
      console.log(`${name}  ${(bytes.length / 1024).toFixed(1)} kB  unicode-range: ${entry.range}`)
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
