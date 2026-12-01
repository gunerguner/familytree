<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTreeStore } from '../../stores/tree';

const route = useRoute();
const router = useRouter();
const tree = useTreeStore();
const inputEl = ref<HTMLInputElement | null>(null);
const keyword = ref('');

const results = computed(() => {
  const text = keyword.value.trim();
  return tree.persons
    .filter((person) => !text || person.name.includes(text) || (person.kinship ?? '').includes(text))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
});

function back() {
  void router.replace({ path: '/m', query: route.query });
}

function open(id: number) {
  void router.replace({ path: '/m', query: { person: String(id) } });
}

onMounted(() => {
  // 直接刷新或深链进入时 store 还是空的，补一次全量拉取
  if (!tree.persons.length) void tree.loadTree().catch(() => {});
  inputEl.value?.focus();
});
</script>

<template>
  <div class="page">
    <header class="bar">
      <button type="button" class="back" @click="back">返回</button>
      <input
        ref="inputEl"
        v-model="keyword"
        class="input"
        type="search"
        placeholder="搜索姓名或称谓"
        autocomplete="off"
      />
    </header>
    <div class="list">
      <button v-for="person in results" :key="person.id" type="button" class="row" @click="open(person.id)">
        <span class="name serif">
          {{ person.name }}
          <span v-if="person.deceased" class="dot" title="已卒" />
        </span>
        <span v-if="person.kinship" class="role">{{ person.kinship }}</span>
      </button>
      <p v-if="!results.length" class="none">没有匹配的人</p>
    </div>
  </div>
</template>

<style scoped>
.page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-paper);
}
.bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: calc(env(safe-area-inset-top) + 4px) var(--m-screen-pad) 4px;
  border-bottom: 1px solid var(--color-border);
}
.back {
  flex: none;
  height: var(--m-tap);
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: #24302c;
  font-size: 15px;
  cursor: pointer;
}
.input {
  flex: 1;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 2px;
  background: #fffdf8;
  color: #24302c;
  font-size: 15px;
}
.input:focus {
  outline: none;
  border-color: var(--color-ink);
}
.list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 var(--m-screen-pad) calc(24px + env(safe-area-inset-bottom));
}
.row {
  display: flex;
  align-items: center;
  width: 100%;
  height: var(--m-tap);
  padding: 0 4px;
  border: 0;
  border-bottom: 1px solid var(--color-border);
  background: transparent;
  color: #24302c;
  text-align: left;
  cursor: pointer;
}
.row:active {
  background: #f3f0e8;
}
.name {
  font-size: 16px;
}
.dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-left: 6px;
  border-radius: 50%;
  background: #1c1c1c;
}
.role {
  margin-left: auto;
  font-size: 13px;
  color: var(--color-muted);
}
.none {
  margin: 24px 0 0;
  font-size: 13px;
  color: #a39a8b;
}
</style>
