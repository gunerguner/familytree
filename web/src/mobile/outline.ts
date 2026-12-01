import type { Marriage, ParentLink, Person } from '../api/types';
import { childLinks, rootIds, spousesOf } from '../lib/graph';

// 移动端大纲的一行：主行是血亲链上的人，配偶行是同一代里挂在本人下面的「配」
export interface OutlineRow {
  id: number;
  kind: 'person' | 'spouse';
  depth: number;
  name: string;
  kinship: string | null;
  deceased: boolean;
  hasChildren: boolean;
  collapsed: boolean;
}

export function buildOutline(
  persons: Person[],
  parents: ParentLink[],
  marriages: Marriage[],
  collapsed: Set<number>,
): OutlineRow[] {
  const byId = new Map(persons.map((person) => [person.id, person]));
  const roots = rootIds(persons, parents, marriages);
  const rootSet = new Set(roots);

  // 结构内的人：从根沿子女可达；与桌面布局一致，这些人不做侧卡重复出现
  const structural = new Set<number>();
  const pending = [...roots];
  while (pending.length) {
    const id = pending.pop()!;
    if (structural.has(id) || !byId.has(id)) continue;
    structural.add(id);
    for (const link of childLinks(id, parents)) pending.push(link.childId);
  }

  const emitted = new Set<number>();
  const rows: OutlineRow[] = [];

  function push(person: Person, kind: OutlineRow['kind'], depth: number, hasChildren = false) {
    rows.push({
      id: person.id,
      kind,
      depth,
      name: person.name,
      kinship: person.kinship,
      deceased: person.deceased,
      hasChildren,
      collapsed: hasChildren && collapsed.has(person.id),
    });
  }

  function emit(id: number, depth: number) {
    if (emitted.has(id)) return;
    const person = byId.get(id);
    if (!person) return;
    emitted.add(id);

    // 配偶（含续弦）与本人同代，紧排在本人下面；结构内或已是根的人另有位置
    const spouses: number[] = [];
    const queue = spousesOf(id, marriages).map((spouse) => spouse.id);
    while (queue.length) {
      const spouseId = queue.shift()!;
      if (spouses.includes(spouseId)) continue;
      if (emitted.has(spouseId) || structural.has(spouseId) || rootSet.has(spouseId) || !byId.has(spouseId)) continue;
      emitted.add(spouseId);
      spouses.push(spouseId);
      for (const co of spousesOf(spouseId, marriages)) queue.push(co.id);
    }

    // 本人与配偶名下的子女都归到这一行下面，保持原始顺序
    const children: number[] = [];
    for (const owner of [id, ...spouses]) {
      for (const link of childLinks(owner, parents)) {
        const childId = link.childId;
        if (childId === id || children.includes(childId) || spouses.includes(childId)) continue;
        if (emitted.has(childId) || !byId.has(childId)) continue;
        children.push(childId);
      }
    }

    push(person, 'person', depth, children.length > 0);
    for (const spouseId of spouses) push(byId.get(spouseId)!, 'spouse', depth);
    if (children.length && collapsed.has(id)) return;
    for (const childId of children) emit(childId, depth + 1);
  }

  for (const root of roots) emit(root, 0);
  return rows;
}

// 从某人沿父母向上收集祖先，用于展开被折叠的分支后再定位
export function ancestorIds(id: number, parents: ParentLink[]): number[] {
  const parentOf = new Map<number, number[]>();
  for (const link of parents) {
    const list = parentOf.get(link.childId) ?? [];
    list.push(link.parentId);
    parentOf.set(link.childId, list);
  }
  const seen = new Set<number>();
  const stack = [...(parentOf.get(id) ?? [])];
  while (stack.length) {
    const current = stack.pop()!;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const parent of parentOf.get(current) ?? []) stack.push(parent);
  }
  return [...seen];
}
