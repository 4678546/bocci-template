<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { getBocchiMessages, type BocchiLocale } from '../i18n/messages'
import { useBocchiParallax } from '../motion/useBocchiParallax'

const props = withDefaults(
  defineProps<{
    locale?: BocchiLocale
    characterSrc?: string
    characterAlt?: string
    initialHidden?: boolean
    autoRevealDelayMs?: number
    showControls?: boolean
    typographyLines?: [string, string, string]
  }>(),
  {
    locale: 'en',
    characterSrc: '/bocchi/bocchi.png',
    characterAlt: 'Gotoh Hitori',
    initialHidden: true,
    autoRevealDelayMs: 1050,
    showControls: true,
    typographyLines: () => ['BOCCHI', 'THE ROCK!', 'STARRY']
  }
)

const msgs = computed(() => getBocchiMessages(props.locale))

const stageRef = ref<HTMLElement | null>(null)
const bgRef = ref<HTMLElement | null>(null)
const artWrapRef = ref<HTMLElement | null>(null)
const pinkBackdropRef = ref<HTMLElement | null>(null)
const charLayerRef = ref<HTMLElement | null>(null)

const cardHidden = shallowRef(props.initialHidden)
const characterFailed = shallowRef(false)

let autoRevealTimer: ReturnType<typeof setTimeout> | null = null

const { onMouseMove, onMouseLeave, resetParallax } = useBocchiParallax({
  stageRef,
  layers: () => [
    {
      element: pinkBackdropRef.value,
      maxX: -10,
      maxY: -8,
      baseTransform: 'skewX(-6deg)'
    },
    {
      element: charLayerRef.value,
      maxX: -22,
      maxY: -14
    }
  ]
})

function scheduleAutoReveal() {
  if (autoRevealTimer) clearTimeout(autoRevealTimer)
  if (!props.initialHidden || props.autoRevealDelayMs <= 0) return
  autoRevealTimer = setTimeout(() => {
    cardHidden.value = false
  }, props.autoRevealDelayMs)
}

function toggleCard() {
  if (autoRevealTimer) clearTimeout(autoRevealTimer)
  cardHidden.value = !cardHidden.value
}

function replayIntro() {
  cardHidden.value = true
  resetParallax()
  for (const el of [bgRef.value, artWrapRef.value]) {
    if (!el) continue
    el.style.display = 'none'
    void el.offsetHeight
    el.style.display = ''
  }
  scheduleAutoReveal()
}

onMounted(() => {
  if (props.initialHidden) {
    scheduleAutoReveal()
  }
})

onUnmounted(() => {
  if (autoRevealTimer) clearTimeout(autoRevealTimer)
})
</script>

<template>
  <div
    ref="stageRef"
    class="bocchi-login-page"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
  >
    <div ref="bgRef" class="bocchi-bg-layer" aria-hidden="true">
      <div class="bocchi-blinds" />
      <div class="bocchi-guide-lines" />
      <svg class="bocchi-svg-guides" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <line class="bocchi-guide-stroke line-1" x1="80" y1="0" x2="80" y2="900" />
        <line class="bocchi-guide-stroke line-2" x1="0" y1="150" x2="1440" y2="150" />
        <line class="bocchi-guide-stroke line-3" x1="0" y1="760" x2="1440" y2="760" />
      </svg>
      <span class="bocchi-orb orb-1" />
      <span class="bocchi-orb orb-2" />
      <span class="bocchi-shard shard-1" />
      <span class="bocchi-shard shard-2" />
      <div class="bocchi-bg-typography">
        <span class="bocchi-typo-line line-a">{{ typographyLines[0] }}</span>
        <span class="bocchi-typo-line line-b">{{ typographyLines[1] }}</span>
        <span class="bocchi-typo-line line-c">{{ typographyLines[2] }}</span>
      </div>
    </div>

    <div
      ref="artWrapRef"
      class="bocchi-magazine-art-wrap"
      :class="{ 'is-showcase': cardHidden }"
      aria-hidden="true"
    >
      <div ref="pinkBackdropRef" class="bocchi-pink-backdrop" />
      <div v-if="!characterFailed" ref="charLayerRef" class="bocchi-character-layer">
        <div class="bocchi-character-shadow" />
        <img
          :src="characterSrc"
          :alt="characterAlt"
          class="bocchi-character-img"
          decoding="async"
          @error="characterFailed = true"
        />
      </div>
    </div>

    <div v-if="showControls" class="bocchi-top-controls">
      <button type="button" class="bocchi-ctrl-pill" @click="replayIntro">
        {{ msgs.replayIntro }}
      </button>
      <button
        type="button"
        class="bocchi-ctrl-pill"
        :class="{ active: cardHidden }"
        @click="toggleCard"
      >
        {{ cardHidden ? msgs.showCard : msgs.hideCard }}
      </button>
    </div>

    <div class="bocchi-login-shell">
      <div class="bocchi-login-card" :class="{ 'is-hidden': cardHidden }">
        <slot />
      </div>
    </div>
  </div>
</template>
