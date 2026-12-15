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
  'preloadBocchiAssets',
  'getCachedBocchiImage',
  'readSafeAreaInsets',
  'computeStageViewport',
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

const desktopVp = kit.computeStageViewport(kit.computeFrameMetrics(1280, 720, 1))
assert.equal(desktopVp.isPortrait, false)
assert.equal(desktopVp.isUltrawide, false)
assert.equal(desktopVp.stageX, 0)
assert.equal(desktopVp.stageW, desktopVp.fullW)

const portraitVp = kit.computeStageViewport(kit.computeFrameMetrics(390, 740, 3))
assert.equal(portraitVp.isPortrait, true)
assert.equal(portraitVp.isUltrawide, false)
assert.equal(portraitVp.isCompact, true)

const ultraWideVp = kit.computeStageViewport(kit.computeFrameMetrics(844, 295, 3))
assert.equal(ultraWideVp.isPortrait, false)
assert.equal(ultraWideVp.isUltrawide, true)
assert.equal(ultraWideVp.isCompact, true)
assert.ok(ultraWideVp.stageX > 0)
assert.ok(ultraWideVp.stageW < ultraWideVp.fullW)
assert.ok(ultraWideVp.stageW / ultraWideVp.stageH <= 2.11)

const notchVp = kit.computeStageViewport(kit.computeFrameMetrics(844, 295, 3), {
  left: 44,
  right: 44,
  top: 0,
  bottom: 21
})
assert.ok(notchVp.stageX >= notchVp.safeArea.left)
assert.ok(notchVp.stageX + notchVp.stageW <= notchVp.fullW - notchVp.safeArea.right + 0.01)

console.log('Smoke test passed:', Object.keys(kit).length, 'exports')
