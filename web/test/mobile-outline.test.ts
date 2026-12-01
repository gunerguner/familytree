import { describe, expect, it } from 'vitest';
import type { Marriage, ParentLink, Person } from '../src/api/types';
import { ancestorIds, buildOutline } from '../src/mobile/outline';

function person(id: number, name: string): Person {
  return {
    id,
    name,
    sex: 'male',
    kinship: null,
    formerName: null,
    nickname: null,
    birthText: null,
    deathText: null,
    narrative: null,
    birthYear: null,
    deceased: false,
    age: null,
  };
}

const noMarriages: Marriage[] = [];

describe('buildOutline', () => {
  it('lists a spouse on the same level and children one level deeper', () => {
    const persons = [person(1, '张尔寿'), person(2, '范氏'), person(3, '张伯森')];
    const parents: ParentLink[] = [
      { childId: 3, parentId: 1, role: 'father', sortOrder: 0 },
      { childId: 3, parentId: 2, role: 'mother', sortOrder: 0 },
    ];
    const marriages: Marriage[] = [{ id: 1, aId: 1, bId: 2, label: '妻子', sortOrder: 0 }];

    const rows = buildOutline(persons, parents, marriages, new Set());
    expect(rows.map((row) => [row.id, row.kind, row.depth, row.hasChildren])).toEqual([
      [1, 'person', 0, true],
      [2, 'spouse', 0, false],
      [3, 'person', 1, false],
    ]);
    expect(rows[0]?.name).toBe('张尔寿');
  });

  it('hides descendants when collapsed but keeps the spouse row', () => {
    const persons = [person(1, '张尔寿'), person(2, '范氏'), person(3, '张伯森')];
    const parents: ParentLink[] = [
      { childId: 3, parentId: 1, role: 'father', sortOrder: 0 },
      { childId: 3, parentId: 2, role: 'mother', sortOrder: 0 },
    ];
    const marriages: Marriage[] = [{ id: 1, aId: 1, bId: 2, label: '妻子', sortOrder: 0 }];

    const rows = buildOutline(persons, parents, marriages, new Set([1]));
    expect(rows.map((row) => [row.id, row.kind, row.depth])).toEqual([
      [1, 'person', 0],
      [2, 'spouse', 0],
    ]);
    expect(rows[0]?.collapsed).toBe(true);
  });

  it('shows unrelated roots side by side at the top level', () => {
    const rows = buildOutline([person(1, '甲'), person(2, '乙')], [], noMarriages, new Set());
    expect(rows.map((row) => [row.id, row.depth])).toEqual([
      [1, 0],
      [2, 0],
    ]);
  });

  it('keeps the next spouse of a side spouse on the same level', () => {
    const persons = [person(1, '张柏森'), person(2, '大姑母'), person(3, '邵季珊')];
    const marriages: Marriage[] = [
      { id: 1, aId: 1, bId: 2, label: '妻子', sortOrder: 0 },
      { id: 2, aId: 2, bId: 3, label: '丈夫', sortOrder: 0 },
    ];
    const rows = buildOutline(persons, [], marriages, new Set());
    expect(rows.map((row) => [row.id, row.kind, row.depth])).toEqual([
      [1, 'person', 0],
      [2, 'spouse', 0],
      [3, 'spouse', 0],
    ]);
  });

  it('puts children of either spouse under the same row', () => {
    const persons = [person(1, '甲'), person(2, '乙'), person(3, '丙'), person(4, '丁')];
    const parents: ParentLink[] = [
      { childId: 3, parentId: 1, role: 'father', sortOrder: 0 },
      { childId: 4, parentId: 2, role: 'mother', sortOrder: 0 },
    ];
    const marriages: Marriage[] = [{ id: 1, aId: 1, bId: 2, label: '妻子', sortOrder: 0 }];

    const rows = buildOutline(persons, parents, marriages, new Set());
    expect(rows.map((row) => [row.id, row.kind, row.depth])).toEqual([
      [1, 'person', 0],
      [2, 'spouse', 0],
      [3, 'person', 1],
      [4, 'person', 1],
    ]);
  });
});

describe('ancestorIds', () => {
  it('walks the parent chain without repeating anyone', () => {
    const parents: ParentLink[] = [
      { childId: 3, parentId: 1, role: 'father', sortOrder: 0 },
      { childId: 3, parentId: 2, role: 'mother', sortOrder: 0 },
      { childId: 1, parentId: 4, role: 'father', sortOrder: 0 },
    ];
    expect(ancestorIds(3, parents).sort((a, b) => a - b)).toEqual([1, 2, 4]);
    expect(ancestorIds(4, parents)).toEqual([]);
  });

  it('survives a malformed cycle', () => {
    const parents: ParentLink[] = [
      { childId: 1, parentId: 2, role: 'father', sortOrder: 0 },
      { childId: 2, parentId: 1, role: 'father', sortOrder: 0 },
    ];
    expect(ancestorIds(1, parents).sort((a, b) => a - b)).toEqual([1, 2]);
  });
});
