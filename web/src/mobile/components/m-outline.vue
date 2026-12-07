<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { Marriage, ParentLink, Person } from '@/api/types';
import { buildOutline } from '@/mobile/outline';

const props = defineProps<{
  persons: Person[];
  parents: ParentLink[];
  marriages: Marriage[];
  collapsed: number[];
  selectedId: number | null;
  focusId: number | null;
  focusSeq: number;
}>();

const emit = defineEmits<{ select: [id: number]; toggle: [id: number] }>();

const rows = computed(() =>
  buildOutline(props.persons, props.parents, props.marriages, new Set(props.collapsed)),
);

const scroller = ref<HTMLElement | null>(null);
const rowEls = new Map<number, HTMLElement>();

function setRow(id: number, el: unknown) {
  if (el instanceof HTMLElement) rowEls.set(id, el);
  else rowEls.delete(id);
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

// 聚焦请求带序号：数据或折叠状态变化后行才出现，因此先挂起再等下一次渲染
const pending = ref<number | null>(null);

function tryScroll() {
  const id = pending.value;
  if (id == null) return;
  const el = rowEls.get(id);
  if (!el) return;
  pending.value = null;
  el.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
}

watch(
  () => props.focusSeq,
  () => {
    if (props.focusId != null) pending.value = props.focusId;
    void nextTick(tryScroll);
  },
);

watch(rows, () => void nextTick(tryScroll));

function toTop() {
  scroller.value?.scrollTo({ top: 0, behavior: scrollBehavior() });
}

defineExpose({ toTop });
</script>

<template>
  <div ref="scroller" class="m-outline">
    <div
      v-for="row in rows"
      :key="`${row.kind}:${row.id}`"
      :ref="(el) => setRow(row.id, el)"
      class="row"
      :class="{ spouse: row.kind === 'spouse', selected: row.id === selectedId }"
      :style="{ paddingLeft: `${row.depth * 18}px` }"
    >
      <span
        v-for="n in row.depth"
        :key="n"
        class="guide"
        :style="{ left: `${(n - 1) * 18 + 10}px` }"
        aria-hidden="true"
      />
      <button
        v-if="row.hasChildren"
        type="button"
        class="fold"
        :aria-label="row.collapsed ? '展开' : '收起'"
        @click="emit('toggle', row.id)"
      >
        {{ row.collapsed ? '▸' : '▾' }}
      </button>
      <span v-else class="fold-spacer" aria-hidden="true" />
      <button type="button" class="main" @click="emit('select', row.id)">
        <span v-if="row.kind === 'spouse'" class="tag">配</span>
        <span class="name serif">
          {{ row.name }}
          <span v-if="row.deceased" class="dot" title="已卒" />
        </span>
        <span v-if="row.kinship" class="kinship">{{ row.kinship }}</span>
      </button>
    </div>
    <p v-if="!rows.length" class="empty">还没有人物</p>
  </div>
</template>

<style scoped>
.m-outline {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 var(--m-screen-pad) calc(88px + env(safe-area-inset-bottom));
  background: #f3f0e8;
}
.row {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 48px;
  border-bottom: 1px solid var(--color-border);
}
.guide {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--color-border);
  opacity: 0.7;
}
.fold,
.fold-spacer {
  flex: none;
  width: 36px;
  height: 48px;
}
.fold {
  padding: 0;
  border: 0;
  background: transparent;
  color: #6d6256;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}
.fold:active {
  background: #ece5d8;
}
.main {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 4px 0 0;
  border: 0;
  background: transparent;
  color: #24302c;
  text-align: left;
  cursor: pointer;
}
.main:active {
  background: #ece5d8;
}
.tag {
  flex: none;
  padding: 1px 4px;
  border: 1px solid var(--color-accent);
  border-radius: 2px;
  color: var(--color-accent);
  font-size: 11px;
  line-height: 1.2;
}
.name {
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row.spouse .name {
  font-size: 15px;
  color: #6d6256;
}
.dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-left: 6px;
  border-radius: 50%;
  background: #1c1c1c;
  vertical-align: middle;
}
.kinship {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  font-size: 13px;
  color: var(--color-muted);
}
.row.selected {
  background: #f7f2e7;
  box-shadow: inset 3px 0 0 var(--color-ink);
}
.row.selected .name {
  color: #1c1c1c;
}
.empty {
  margin: 24px 0 0;
  font-size: 14px;
  color: #a39a8b;
}
</style>
