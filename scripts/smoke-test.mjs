import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as kit from '../dist/index.js'

assert.equal(kit.BOCCHI_PALETTE.primary, '#fc67a7')
assert.equal(kit.BOCCHI_UPSTREAM_PALETTE.splashBg, '#1F1F1F')

for (const fn of [
  'createBocchiShowcase',
  'createMisayosStage',
  'createPoulsenStage',
  'createBocchiSplash',
  'BezierAnimation',
  'getBocchiMessages',
  'resolveBocchiLocale',
  'getNextBocchiLocale'
]) {
  assert.equal(typeof kit[fn], 'function', `Missing export: ${fn}`)
}
assert.ok(kit.BOCCHI_ICON_PATHS, 'Missing BOCCHI_ICON_PATHS')
assert.deepEqual(kit.BOCCHI_LOCALE_LABELS, {
  en: 'EN',
  'zh-CN': '中文',
  'ja-JP': '日本語'
})

assert.equal(kit.resolveBocchiLocale('zh-Hans'), 'zh-CN')
assert.equal(kit.resolveBocchiLocale('zh'), 'zh-CN')
assert.equal(kit.resolveBocchiLocale('ja'), 'ja-JP')
assert.equal(kit.resolveBocchiLocale('jp'), 'ja-JP')
assert.equal(kit.resolveBocchiLocale('en-US'), 'en')
assert.equal(kit.resolveBocchiLocale(''), 'en')
assert.equal(kit.resolveBocchiLocale(null), 'en')
assert.equal(kit.resolveBocchiLocale('fr'), 'en')

assert.equal(kit.getNextBocchiLocale('en'), 'zh-CN')
assert.equal(kit.getNextBocchiLocale('zh-CN'), 'ja-JP')
assert.equal(kit.getNextBocchiLocale('ja-JP'), 'en')

for (const loc of ['en', 'zh-CN', 'ja-JP']) {
  const m = kit.getBocchiMessages(loc)
  assert.deepEqual(m.misayos.heroLines, ['BOCCHI', 'THE ROCK!'])
  assert.equal(m.misayos.decorateText, 'SOCIAL  PHOBIA')
  assert.equal(m.misayos.subtitlePill, 'Gotoh Hitori')
  assert.equal(m.misayos.taglineBox, 'A reclusive girl')
  assert.equal(m.poulsen.firstName, 'HITORI')
  assert.equal(m.poulsen.lastName, 'GOTO')
  assert.equal(m.poulsen.aliasText, 'ギターヒーロー')
}

assert.equal(kit.getBocchiMessages('zh-CN').members.bocchi, '波奇')
assert.equal(kit.getBocchiMessages('en').misayos.menu.single, 'SinglePlayer')
assert.equal(kit.getBocchiMessages('zh-CN').misayos.menu.single, '单人模式')
assert.equal(kit.getBocchiMessages('ja-JP').misayos.menu.single, 'シングルプレイ')
assert.equal(kit.getBocchiMessages('en').poulsen.menu.single, 'SinglePlayer')
assert.equal(kit.getBocchiMessages('zh-CN').poulsen.menu.single, '单人模式')
assert.equal(kit.getBocchiMessages('ja-JP').poulsen.menu.single, 'シングルプレイ')
assert.equal(kit.getBocchiMessages('en').splashTapToStart, 'TAP TO START')
assert.equal(kit.getBocchiMessages('zh-CN').splashTapToStart, '点击任意处开始')
assert.equal(kit.getBocchiMessages('ja-JP').splashTapToStart, 'タップして開始')

for (const dts of [
  'dist/index.d.ts',
  'dist/src/index.d.ts',
  'dist/src/scenes/misayos.d.ts',
  'dist/adapters/vue/index.d.ts',
  'dist/adapters/react/index.d.ts'
]) {
  assert.ok(fs.existsSync(dts), `Missing declaration: ${dts}`)
}
assert.ok(fs.readFileSync('dist/src/index.d.ts', 'utf8').includes('MisayosDrawerTrigger'))
assert.ok(fs.readFileSync('dist/src/scenes/misayos.d.ts', 'utf8').includes('MisayosDrawerTrigger'))
assert.ok(fs.readFileSync('dist/src/scenes/misayos.d.ts', 'utf8').includes('pinOnHover'))

const vueOut = fs.readFileSync('dist/adapters/vue/components.js', 'utf8')
assert.ok(!vueOut.includes('.vue'), 'Unexpected .vue import in pure TS Vue output')

console.log('Smoke test passed:', Object.keys(kit).length, 'exports')
