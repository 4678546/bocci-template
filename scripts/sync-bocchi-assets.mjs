#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const customOutDir = process.argv[2]
const OUTPUT_DIR = customOutDir
  ? path.resolve(process.cwd(), customOutDir)
  : path.resolve(__dirname, '../public/bocchi')

const BASE_RAW_URL =
  'https://raw.githubusercontent.com/baier233/bocchi-template-1.21.5/main/common/src/main/resources/assets/minecraft/client/textures'

const TEXTURE_FILES = [
  'bocchi.png',
  'bocchi_loading.png',
  'gotoh.png',
  'gotoh_image_1.png',
  'gotoh_image_2.png',
  'logo.png'
]

async function syncAssets() {
  await mkdir(OUTPUT_DIR, { recursive: true })
  console.log(`[bocchi-sync] Target directory: ${OUTPUT_DIR}`)

  let okCount = 0
  for (const fileName of TEXTURE_FILES) {
    const url = `${BASE_RAW_URL}/${fileName}`
    const dest = path.join(OUTPUT_DIR, fileName)
    try {
      const resp = await fetch(url)
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} ${resp.statusText}`)
      }
      const buffer = Buffer.from(await resp.arrayBuffer())
      await writeFile(dest, buffer)
      okCount += 1
      console.log(`[bocchi-sync] OK ${fileName} (${(buffer.byteLength / 1024).toFixed(1)} KB)`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error(`[bocchi-sync] FAILED ${fileName}: ${msg}`)
    }
  }

  if (okCount === 0) {
    console.error('[bocchi-sync] Failed to download assets. Check network or place files into public/bocchi/.')
    process.exitCode = 1
    return
  }
  console.log(`[bocchi-sync] Done: ${okCount}/${TEXTURE_FILES.length} CC0-1.0 textures synced.`)
}

void syncAssets()
