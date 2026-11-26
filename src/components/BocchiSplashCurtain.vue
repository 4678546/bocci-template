<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'
import { getBocchiMessages, type BocchiLocale } from '../i18n/messages'
import { BOCCHI_SPLASH_FINISHED_EVENT, BOCCHI_SPLASH_REPLAY_EVENT } from '../motion/splashEvents'
import BocchiHairCubes from './BocchiHairCubes.vue'

const props = withDefaults(
  defineProps<{
    locale?: BocchiLocale
    brandTag?: string
    tapToStartText?: string
    skipHintText?: string
    spriteSrc?: string
    sessionKey?: string
    durationMs?: number
    oncePerSession?: boolean
  }>(),
  {
    locale: 'en',
    spriteSrc: '/bocchi/bocchi_loading.png',
    sessionKey: 'bocchi_ui_splash_seen',
    durationMs: 920,
    oncePerSession: true
  }
)

const localized = computed(() => getBocchiMessages(props.locale))
const resolvedBrandTag = computed(() => props.brandTag ?? localized.value.splashBrandTag)
const resolvedTapToStart = computed(() => props.tapToStartText ?? localized.value.splashTapToStart)
const resolvedSkipHint = computed(() => props.skipHintText ?? localized.value.splashSkipHint)

const emit = defineEmits<{
  (e: 'finish'): void
}>()

const visible = shallowRef(false)
const exiting = shallowRef(false)
const ready = shallowRef(false)
const progress = shallowRef(0)
const spriteAvailable = shallowRef(false)

let rafId: number | null = null
let closeTimer: ReturnType<typeof setTimeout> | null = null

function finishSplash() {
  if (!visible.value || exiting.value) return
  exiting.value = true
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  try {
    sessionStorage.setItem(props.sessionKey, '1')
  } catch {
    // Ignore restricted storage environments
  }
  window.dispatchEvent(new CustomEvent(BOCCHI_SPLASH_FINISHED_EVENT))
  emit('finish')
  closeTimer = setTimeout(() => {
    visible.value = false
    exiting.value = false
  }, 460)
}

function handleBackdropClick() {
  if (!ready.value) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    progress.value = 100
    ready.value = true
    return
  }
  finishSplash()
}

function handleKeydown(e: KeyboardEvent) {
  if (!visible.value) return
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
    e.preventDefault()
    finishSplash()
  }
}

function probeSpriteSheet() {
  if (typeof Image === 'undefined') return
  const img = new Image()
  img.onload = () => {
    spriteAvailable.value = true
  }
  img.onerror = () => {
    spriteAvailable.value = false
  }
  img.src = props.spriteSrc
}

function startProgressAnimation() {
  if (rafId !== null) cancelAnimationFrame(rafId)
  const start = performance.now()
  const tick = (now: number) => {
    const elapsed = now - start
    const ratio = Math.min(1, elapsed / props.durationMs)
    const eased = 1 - Math.pow(1 - ratio, 3)
    progress.value = Math.round(eased * 100)
    if (ratio < 1) {
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = null
      ready.value = true
    }
  }
  rafId = requestAnimationFrame(tick)
}

function startSplash() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  exiting.value = false
  ready.value = false
  progress.value = 0
  visible.value = true
  probeSpriteSheet()
  startProgressAnimation()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener(BOCCHI_SPLASH_REPLAY_EVENT, startSplash)
  if (props.oncePerSession) {
    try {
      if (sessionStorage.getItem(props.sessionKey) === '1') {
        return
      }
    } catch {
      // Ignore restricted storage environments
    }
  }
  startSplash()
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  if (closeTimer) clearTimeout(closeTimer)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener(BOCCHI_SPLASH_REPLAY_EVENT, startSplash)
})
</script>

<template>
  <div
    v-if="visible"
    class="bocchi-splash-curtain"
    :class="{ exiting, ready }"
    role="button"
    tabindex="0"
    @click="handleBackdropClick"
  >
    <div class="splash-blinds" aria-hidden="true" />

    <div class="splash-center">
      <div class="splash-brand-tag">
        <BocchiHairCubes />
        <span>{{ resolvedBrandTag }}</span>
      </div>

      <div class="splash-progress-wrap">
        <div class="splash-progress-track">
          <div class="splash-progress-fill" :style="{ width: `${progress}%` }" />
          <div class="splash-runner" :style="{ left: `calc(${progress}% - 14px)` }">
            <div
              v-if="spriteAvailable"
              class="splash-sprite"
              :style="{ backgroundImage: `url('${spriteSrc}')` }"
            />
            <span v-else class="splash-runner-dot" />
          </div>
        </div>
        <span class="splash-percent">{{ progress }}%</span>
      </div>

      <div class="splash-tap-prompt" :class="{ active: ready }">
        <div class="tap-glow-text">{{ resolvedTapToStart }}</div>
        <div class="tap-sub-hint">{{ resolvedSkipHint }}</div>
      </div>
    </div>
  </div>
</template>
