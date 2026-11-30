#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

function resolveTscCliJs() {
  const candidates = [
    path.join(ROOT_DIR, 'node_modules', 'typescript', 'bin', 'tsc'),
    path.resolve(ROOT_DIR, '../frontend/node_modules/typescript/bin/tsc')
  ]
  for (const c of candidates) {
    if (existsSync(c)) return c
  }
  return null
}

function runTscBuild() {
  const tscJs = resolveTscCliJs()
  if (tscJs) {
    execFileSync(process.execPath, [tscJs, '-p', 'tsconfig.build.json'], {
      cwd: ROOT_DIR,
      stdio: 'inherit'
    })
    return
  }
  const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx'
  execFileSync(npxBin, ['--yes', '-p', 'typescript', 'tsc', '-p', 'tsconfig.build.json'], {
    cwd: ROOT_DIR,
    stdio: 'inherit'
  })
}

const RELATIVE_SPECIFIER_RE =
  /((?:from|import)\s+['"])(\.\.?\/[^'"]+?)(['"])/g

function appendJsExtensionIfNeeded(filePath, content) {
  const dir = path.dirname(filePath)
  return content.replace(RELATIVE_SPECIFIER_RE, (full, prefix, spec, suffix) => {
    if (/\.(?:js|mjs|cjs|json|css|vue)$/i.test(spec)) {
      return full
    }
    const targetAsIndex = path.resolve(dir, spec, 'index.js')
    if (existsSync(targetAsIndex)) {
      return `${prefix}${spec}/index.js${suffix}`
    }
    return `${prefix}${spec}.js${suffix}`
  })
}

async function rewriteRelativeImportsInDir(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await rewriteRelativeImportsInDir(fullPath)
      continue
    }
    if (!entry.name.endsWith('.js') && !entry.name.endsWith('.d.ts')) {
      continue
    }
    const raw = await fs.readFile(fullPath, 'utf8')
    const updated = appendJsExtensionIfNeeded(fullPath, raw)
    if (updated !== raw) {
      await fs.writeFile(fullPath, updated, 'utf8')
    }
  }
}

async function copyStyles() {
  const srcStyles = path.join(ROOT_DIR, 'src', 'styles')
  const dstStyles = path.join(DIST_DIR, 'styles')
  await fs.mkdir(dstStyles, { recursive: true })
  const files = await fs.readdir(srcStyles)
  for (const f of files) {
    if (f.endsWith('.css')) {
      await fs.copyFile(path.join(srcStyles, f), path.join(dstStyles, f))
    }
  }
}

async function copyVueComponentsAndTypes() {
  const srcCompDir = path.join(ROOT_DIR, 'src', 'components')
  const dstCompDir = path.join(DIST_DIR, 'src', 'components')
  await fs.mkdir(dstCompDir, { recursive: true })

  const files = await fs.readdir(srcCompDir)
  for (const f of files) {
    if (!f.endsWith('.vue')) continue
    const rawVue = await fs.readFile(path.join(srcCompDir, f), 'utf8')
    // Rewrite extensionless relative TS module imports inside <script setup> to `.js`
    const normalizedVue = rawVue.replace(
      /(from\s+['"])(\.\.?\/[^'"]+?)(['"])/g,
      (full, pre, spec, suf) => (/\.(?:js|vue|css)$/.test(spec) ? full : `${pre}${spec}.js${suf}`)
    )
    await fs.writeFile(path.join(dstCompDir, f), normalizedVue, 'utf8')
  }

  // Emit strongly typed Vue component declarations without requiring `*.vue` shims in consumers
  const vueAdapterDir = path.join(DIST_DIR, 'adapters', 'vue')
  await fs.writeFile(
    path.join(vueAdapterDir, 'components.d.ts'),
    `import type { DefineComponent } from 'vue'
import type { BocchiLocale } from '../../src/i18n/messages.js'

export interface BocchiHairCubesProps {
  size?: number
}

export interface BocchiSplashCurtainProps {
  locale?: BocchiLocale
  brandTag?: string
  tapToStartText?: string
  skipHintText?: string
  spriteSrc?: string
  sessionKey?: string
  durationMs?: number
  oncePerSession?: boolean
}

export interface BocchiLoginStageProps {
  locale?: BocchiLocale
  characterSrc?: string
  characterAlt?: string
  initialHidden?: boolean
  autoRevealDelayMs?: number
  showControls?: boolean
  typographyLines?: [string, string, string]
}

export declare const BocchiHairCubes: DefineComponent<BocchiHairCubesProps>
export declare const BocchiSplashCurtain: DefineComponent<BocchiSplashCurtainProps>
export declare const BocchiLoginStage: DefineComponent<BocchiLoginStageProps>
`,
    'utf8'
  )

  await fs.writeFile(
    path.join(vueAdapterDir, 'index.d.ts'),
    `export {
  useBocchiParallax,
  type UseBocchiParallaxOptions
} from '../../src/motion/useBocchiParallax.js'

export {
  BocchiHairCubes,
  BocchiSplashCurtain,
  BocchiLoginStage,
  type BocchiHairCubesProps,
  type BocchiSplashCurtainProps,
  type BocchiLoginStageProps
} from './components.js'
`,
    'utf8'
  )
}

async function writeRootEntryBarrel() {
  await fs.writeFile(
    path.join(DIST_DIR, 'index.js'),
    `export * from './src/index.js'\n`,
    'utf8'
  )
  await fs.writeFile(
    path.join(DIST_DIR, 'index.d.ts'),
    `export * from './src/index.js'\n`,
    'utf8'
  )
}

async function main() {
  console.log('[bocchi-build] Cleaning dist/...')
  await fs.rm(DIST_DIR, { recursive: true, force: true })

  console.log('[bocchi-build] Compiling TypeScript ESM + declarations...')
  runTscBuild()

  console.log('[bocchi-build] Rewriting relative ESM specifiers...')
  await rewriteRelativeImportsInDir(DIST_DIR)

  console.log('[bocchi-build] Copying CSS stylesheets & Vue SFC adapters...')
  await copyStyles()
  await copyVueComponentsAndTypes()
  await writeRootEntryBarrel()

  console.log('[bocchi-build] Build completed successfully -> dist/')
}

void main()
