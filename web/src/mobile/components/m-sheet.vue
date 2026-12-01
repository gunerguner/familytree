<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{
  show: boolean;
  // 详情态可下滑关闭；表单态固定全屏、不可误关
  closable: boolean;
  full: boolean;
}>();

const emit = defineEmits<{ close: [] }>();

type Stage = 'peek' | 'full';
const stage = ref<Stage>('peek');
watch(
  () => props.show,
  (show) => {
    if (show) stage.value = 'peek';
  },
);

const height = computed(() => {
  if (props.full) return '100%';
  return stage.value === 'full' ? '92%' : '45%';
});

let startY = 0;
let dragging = false;

function onGrabStart(event: TouchEvent) {
  dragging = true;
  startY = event.touches[0]?.clientY ?? 0;
}

function onGrabMove(event: TouchEvent) {
  if (!dragging) return;
  const dy = (event.touches[0]?.clientY ?? 0) - startY;
  if (dy < -48) {
    dragging = false;
    stage.value = 'full';
    return;
  }
  if (dy > 48 && props.closable) {
    dragging = false;
    emit('close');
  }
}

function onGrabEnd() {
  dragging = false;
}

function toggleStage() {
  stage.value = stage.value === 'peek' ? 'full' : 'peek';
}
</script>

<template>
  <div v-if="show" class="m-sheet-layer" :class="{ overlay: full }">
    <div v-if="closable" class="mask" @click="emit('close')" />
    <div class="sheet" :style="{ height }">
      <div
        v-if="!full"
        class="grip"
        @touchstart="onGrabStart"
        @touchmove="onGrabMove"
        @touchend="onGrabEnd"
        @touchcancel="onGrabEnd"
        @click="toggleStage"
      >
        <span class="bar" />
      </div>
      <div class="content" :class="{ 'pad-top': full }">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.m-sheet-layer {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}
/* 全屏表单态：fixed 覆盖整个视口，含顶栏 */
.m-sheet-layer.overlay {
  position: fixed;
  z-index: 20;
}
.mask {
  position: absolute;
  inset: 0;
  background: rgba(36, 48, 44, 0.25);
  pointer-events: auto;
}
.sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background: var(--color-paper);
  border-radius: var(--m-sheet-radius) var(--m-sheet-radius) 0 0;
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -4px 16px rgba(36, 48, 44, 0.08);
  transition: height 250ms var(--m-ease);
  pointer-events: auto;
}
.grip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  flex: none;
  touch-action: none;
  cursor: grab;
}
.bar {
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: var(--color-border);
}
.content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 var(--m-screen-pad) calc(24px + env(safe-area-inset-bottom));
}
.content.pad-top {
  padding-top: calc(12px + env(safe-area-inset-top));
}
</style>
