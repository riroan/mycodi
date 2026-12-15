/**
 * 되돌리기용: 바꾸기 전 항목만 기억했다가 그 항목만 예전 값으로 돌린다.
 * 목록 전체를 예전 사본으로 덮으면 그사이 다른 곳에서 고친 것까지 사라진다.
 */
export function restoreById<T extends { id: string }>(before: T[]): (cur: T[]) => T[] {
  const m = new Map(before.map((x) => [x.id, x]));
  return (cur) => cur.map((x) => m.get(x.id) ?? x);
}

/** 지운 항목을 원래 자리 근처에 다시 넣는다 (이미 있으면 그대로) */
export function reinsert<T extends { id: string }>(item: T, index: number): (cur: T[]) => T[] {
  return (cur) => (cur.some((x) => x.id === item.id) ? cur : [...cur.slice(0, index), item, ...cur.slice(index)]);
}
