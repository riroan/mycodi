/**
 * 두 기기가 같은 항목을 따로 고쳤을 때 둘 다 살리는 합치기.
 * - id 가 있는 목록(옷장·코디·주문…): id 로 합친다. 같은 id 를 둘 다 고쳤으면 newer 쪽.
 * - 날짜별 기록 같은 객체: 키를 합치고, 같은 키는 안쪽까지 같은 규칙으로.
 * - 그 밖(숫자·글자·id 없는 목록): newer 쪽.
 * 한쪽에서 지운 것은 다른 쪽에 남아 있으면 되살아난다. 새로 넣은 걸 잃는 것보다 낫다고 본다.
 */
export function mergeValues(server: unknown, local: unknown, newer: "server" | "local"): unknown {
  const pick = newer === "local" ? local : server;
  if (Array.isArray(server) && Array.isArray(local)) {
    const withId = (a: unknown[]) => a.every((x) => isObj(x) && typeof x.id === "string");
    if (withId(server) && withId(local)) {
      const sMap = new Map((server as { id: string }[]).map((x) => [x.id, x]));
      const lIds = new Set((local as { id: string }[]).map((x) => x.id));
      // 다른 기기에서 새로 넣은 것은 앞에 (새 옷이 위로 오는 목록이 많다)
      const serverOnly = (server as { id: string }[]).filter((x) => !lIds.has(x.id));
      const both = (local as { id: string }[]).map((x) => (sMap.has(x.id) ? (mergeValues(sMap.get(x.id), x, newer) as { id: string }) : x));
      return [...serverOnly, ...both];
    }
    if ([...server, ...local].every((x) => typeof x !== "object" || x === null)) {
      const seen = new Set(local);
      return [...local, ...server.filter((x) => !seen.has(x))];
    }
    return pick;
  }
  if (isObj(server) && isObj(local)) {
    const out: Record<string, unknown> = { ...server };
    for (const [k, v] of Object.entries(local)) out[k] = k in server ? mergeValues(server[k], v, newer) : v;
    return out;
  }
  return pick;
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
