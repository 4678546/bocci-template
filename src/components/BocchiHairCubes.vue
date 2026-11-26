<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
  }>(),
  {
    size: 7
  }
)
</script>

<template>
  <span class="bocchi-hair-cubes" aria-hidden="true">
    <span class="cube-yellow" :style="{ width: `${size}px`, height: `${size}px` }" />
    <span class="cube-blue" :style="{ width: `${size}px`, height: `${size}px` }" />
  </span>
</template>
