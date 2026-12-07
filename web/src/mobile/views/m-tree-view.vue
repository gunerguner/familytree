<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import PersonPanel from '@/components/person-panel.vue';
import { ApiError } from '@/api/client';
import { useSessionStore } from '@/stores/session';
import { useTreeStore } from '@/stores/tree';
import MOutline from '@/mobile/components/m-outline.vue';
import MSheet from '@/mobile/components/m-sheet.vue';
import { ancestorIds } from '@/mobile/outline';

const route = useRoute();
const router = useRouter();
const session = useSessionStore();
const tree = useTreeStore();
const message = useMessage();
const outline = ref<InstanceType<typeof MOutline> | null>(null);
const loadFailed = ref(false);

const personId = computed(() => {
  const raw = Array.isArray(route.query.person) ? route.query.person[0] : route.query.person;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
});
const creating = computed(() => {
  const raw = Array.isArray(route.query.create) ? route.query.create[0] : route.query.create;
  return raw === '1';
});
const showPanel = computed(() => creating.value || personId.value != null);

const editing = ref(false);
const draftKind = ref<'child' | 'spouse' | 'parent' | null>(null);
const formActive = computed(() => creating.value || editing.value || draftKind.value != null);

// 聚焦请求：点行、深链、搜索与保存后大纲居中到对应人物
const focusId = ref<number | null>(null);
const focusSeq = ref(0);

function requestFocus(id: number | null) {
  focusId.value = id;
  focusSeq.value += 1;
}

// 深链或搜索定位到的人若被折叠的分支藏住，先展开他的祖先
function revealAncestors(id: number) {
  for (const ancestor of ancestorIds(id, tree.parents)) {
    if (tree.collapsed.includes(ancestor)) tree.toggle(ancestor);
  }
}

watch(
  () => personId.value,
  (id) => {
    if (id == null) return;
    revealAncestors(id);
    requestFocus(id);
  },
  { immediate: true },
);

// 首次拉取完成前 parents 为空，展开与定位要等数据到位后再做一次
watch(
  () => tree.persons.length,
  (count) => {
    const id = personId.value;
    if (!count || id == null) return;
    revealAncestors(id);
    requestFocus(id);
  },
);

watch(
  () => [personId.value, creating.value] as const,
  async ([id, create]) => {
    editing.value = false;
    draftKind.value = null;
    if (create || id == null) {
      tree.detail = null;
      return;
    }
    try {
      await tree.openPerson(id);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        message.error('找不到这个人');
        await router.replace({ path: '/m' });
      } else if (error instanceof ApiError) {
        message.error(error.message);
      } else {
        message.error('网络中断，请再试一次');
      }
    }
  },
  { immediate: true },
);

async function loadTree() {
  loadFailed.value = false;
  try {
    await tree.loadTree();
  } catch {
    loadFailed.value = true;
  }
}

function select(id: number) {
  void router.replace({ path: '/m', query: { person: String(id) } });
}

function toggle(id: number) {
  tree.toggle(id);
}

function createPerson() {
  void router.replace({ path: '/m', query: { create: '1' } });
}

function closePanel() {
  editing.value = false;
  draftKind.value = null;
  void router.replace({ path: '/m' });
}

async function saved(id: number) {
  editing.value = false;
  draftKind.value = null;
  await router.replace({ path: '/m', query: { person: String(id) } });
}

function goSearch() {
  void router.replace({ path: '/m/search', query: route.query });
}

async function logout() {
  await session.logout();
  await router.replace('/m/login');
}

onMounted(() => {
  void loadTree();
});
</script>

<template>
  <div class="page">
    <header class="bar">
      <button type="button" class="brand serif" @click="outline?.toTop()">族谱</button>
      <div class="actions">
        <button type="button" class="bar-btn" @click="goSearch">搜索</button>
        <button type="button" class="bar-btn" @click="logout">退出</button>
      </div>
    </header>
    <div class="body">
      <div v-if="loadFailed" class="load-error">
        <span>族谱加载失败，请检查网络后重试</span>
        <button type="button" class="retry" @click="loadTree">重试</button>
      </div>
      <m-outline
        ref="outline"
        :persons="tree.persons"
        :parents="tree.parents"
        :marriages="tree.marriages"
        :collapsed="tree.collapsed"
        :selected-id="creating ? null : personId"
        :focus-id="focusId"
        :focus-seq="focusSeq"
        @select="select"
        @toggle="toggle"
      />
      <button type="button" class="fab" @click="createPerson">＋新建</button>
      <m-sheet :show="showPanel" :closable="showPanel && !formActive" :full="formActive" @close="closePanel">
        <person-panel
          :detail="tree.detail"
          :creating="creating"
          :editing="editing"
          @edit="editing = true"
          @close="closePanel"
          @cancel-edit="editing = false"
          @draft-change="(kind) => (draftKind = kind)"
          @saved="saved"
        />
      </m-sheet>
    </div>
  </div>
</template>

<style scoped>
.page {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(48px + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) 8px 0 var(--m-screen-pad);
  background: var(--color-paper);
  border-bottom: 1px solid var(--color-border);
}
.brand {
  padding: 0;
  border: 0;
  background: transparent;
  color: #24302c;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.14em;
  cursor: pointer;
}
.actions {
  display: flex;
  align-items: center;
}
.bar-btn {
  min-width: 44px;
  height: 44px;
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: #24302c;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}
.bar-btn:active {
  background: #f3f0e8;
}
.body {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
}
.load-error {
  position: absolute;
  z-index: 7;
  top: 16px;
  left: var(--m-screen-pad);
  right: var(--m-screen-pad);
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--color-accent);
  font-size: 14px;
}
.retry {
  flex: none;
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--color-border);
  border-radius: 2px;
  background: var(--color-paper);
  color: #24302c;
  font-size: 13px;
  cursor: pointer;
}
.fab {
  position: absolute;
  z-index: 4;
  right: var(--m-screen-pad);
  bottom: calc(var(--m-screen-pad) + env(safe-area-inset-bottom));
  height: 48px;
  padding: 0 20px;
  border: 0;
  border-radius: 999px;
  background: var(--color-ink);
  color: #fffcf7;
  font-size: 15px;
  line-height: 1;
  box-shadow: 0 2px 10px rgba(36, 48, 44, 0.2);
  cursor: pointer;
}
.fab:active {
  opacity: 0.9;
}
</style>
