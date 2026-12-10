/** 비슷한 체형 사람들이 저장한 룩 (예시). 실제 커뮤니티 대신 룩마다 고정된 가상 저장자를 만든다 */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 0~1 사이 값 둘로 정규분포 근사 (12개 합 대신 4개 합, 결정적) */
function normal(seed: string, mean: number, sd: number): number {
  let s = 0;
  for (let i = 0; i < 4; i++) s += (hash(`${seed}:${i}`) % 10000) / 10000;
  return mean + ((s - 2) / Math.sqrt(4 / 12)) * sd;
}

export interface Saver {
  height: number;
  weight: number;
}

/** 룩마다 30~90명의 가상 저장자. 룩마다 체형 분포가 조금씩 다르다 */
export function lookSavers(lookId: string): Saver[] {
  const n = 30 + (hash("n:" + lookId) % 61);
  const hMean = 171 + (hash("h:" + lookId) % 9); // 171~179
  const wMean = 64 + (hash("w:" + lookId) % 15); // 64~78
  return Array.from({ length: n }, (_, i) => ({
    height: Math.round(normal(`${lookId}:h:${i}`, hMean, 5)),
    weight: Math.round(normal(`${lookId}:w:${i}`, wMean, 7)),
  }));
}

/** 키 ±4cm, 몸무게 ±6kg 안의 저장자 수 */
export function similarSaves(lookId: string, height: number, weight: number): number {
  return lookSavers(lookId).filter((s) => Math.abs(s.height - height) <= 4 && Math.abs(s.weight - weight) <= 6).length;
}
