"use client";
import { mergeValues } from "@mycodi/engine";
import { get, set } from "idb-keyval";
import { useCallback, useEffect, useSyncExternalStore } from "react";

/**
 * 저장 상태. 같은 key를 쓰는 모든 컴포넌트가 한 값을 공유한다.
 * 원본은 서버(/api/store, PVC)이고 기기(IndexedDB)는 오프라인에서도 열리게 두는 사본이다.
 * 앱을 켤 때 syncStore로 맞추고, 고칠 때마다 서버에 올린다.
 */
const PREFIX = "mycodi:";
const values = new Map<string, unknown>();
const loading = new Map<string, Promise<void>>();
const listeners = new Map<string, Set<() => void>>();
/** 읽어 온 값을 앱이 기대하는 모양으로 맞추는 함수 (키별, 선택) */
const normalizers = new Map<string, (v: unknown) => unknown>();

export function registerNormalizer(key: string, fn: (v: unknown) => unknown) {
  normalizers.set(key, fn);
}

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

/** 목록 자리에 목록이, 객체 자리에 객체가 있는지 (깨진 백업으로 화면이 죽지 않게) */
function sameShape(v: unknown, init: unknown): boolean {
  if (Array.isArray(init)) return Array.isArray(v);
  if (init && typeof init === "object") return !!v && typeof v === "object" && !Array.isArray(v);
  return true;
}

function load<T>(key: string, init: () => T): Promise<void> {
  let p = loading.get(key);
  if (!p) {
    p = get<T>(PREFIX + key)
      .then((v) => {
        if (v !== undefined) {
          const fix = normalizers.get(key);
          let out: unknown = v;
          try {
            if (fix) out = fix(v);
            else if (!sameShape(v, init())) out = init();
          } catch {
            out = init();
          }
          values.set(key, out);
        }
        else {
          const seeded = init();
          values.set(key, seeded);
          void set(PREFIX + key, seeded).catch(() => undefined);
        }
      })
      .catch(() => {
        values.set(key, init());
      })
      .finally(() => emit(key));
    loading.set(key, p);
  }
  return p;
}

/* ---- 서버 동기화: 서버(/api/store)가 원본, IndexedDB는 오프라인용 사본 ---- */
const TIMES = "mycodi~times"; // 키별 마지막으로 고친 시각 (ms)
const PRESYNC = "mycodi~presync"; // 처음 서버 값으로 덮기 전 이 기기 데이터 (만일을 위해 한 번만)
let timesP: Promise<Record<string, number>> | undefined;
const getTimes = () =>
  (timesP ??= get<Record<string, number>>(TIMES).then(
    (m) => m ?? {},
    (): Record<string, number> => ({}),
  ));

const KEY_OK = /^[A-Za-z0-9_-]{1,64}$/;

/*
 * 키별로 이 기기 사본이 바탕으로 삼은 서버 시각. 오프라인에서 고친 사이 다른 기기도 같은 키를 고쳤는지
 * (둘 다 이 시각 뒤에 바뀌었는지) 알아야 한쪽을 통째로 버리지 않고 합칠 수 있다.
 */
const BASE = "mycodi~base";
let baseP: Promise<Record<string, number>> | undefined;
const getBase = () =>
  (baseP ??= get<Record<string, number>>(BASE).then(
    (m) => m ?? {},
    (): Record<string, number> => ({}),
  ));
function setBase(key: string, t: number) {
  void getBase()
    .then((b) => ((b[key] = Math.max(b[key] ?? 0, t)), set(BASE, b)))
    .catch(() => undefined);
}

/* 서버에 못 올린 키. 화면에 "저장 대기"를 띄우고, 다시 연결되면 syncStore가 올린다 */
const unsent = new Set<string>();
const unsentListeners = new Set<() => void>();
let unsentSnap = 0;
function setUnsent(key: string, failed: boolean) {
  if (failed === unsent.has(key)) return;
  if (failed) unsent.add(key);
  else unsent.delete(key);
  unsentSnap = unsent.size;
  unsentListeners.forEach((l) => l());
}
/** 서버에 아직 못 올린 항목 수 */
export function useUnsentCount(): number {
  return useSyncExternalStore(
    (cb) => (unsentListeners.add(cb), () => unsentListeners.delete(cb)),
    () => unsentSnap,
    () => 0,
  );
}

function push(key: string, v: unknown, t: number) {
  if (!KEY_OK.test(key)) return; // 서버가 받지 않는 키 (기기에만 둔다)
  void fetch("/api/store", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, t, v }),
  }).then(
    // 서버가 더 늦은 값을 갖고 있어 안 받은 것(ok:false)은 실패가 아니다
    async (res) => {
      setUnsent(key, !res.ok);
      const j = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (res.ok && j?.ok) setBase(key, t);
    },
    () => setUnsent(key, true), // 오프라인: 다시 연결되거나 다음 실행 때 syncStore가 올린다
  );
}

/** 서버와 맞춘다: 서버가 더 최근이면 가져오고, 이 기기에만 있거나 이 기기가 더 최근이면 올린다. */
let syncing: Promise<void> | undefined;
export function syncStore(): Promise<void> {
  return (syncing ??= doSync().finally(() => (syncing = undefined)));
}

async function doSync(): Promise<void> {
  let server: Record<string, { t: number; v: unknown }>;
  try {
    const res = await fetch("/api/store", { cache: "no-store", signal: AbortSignal.timeout(5000) });
    const j = (await res.json()) as { off?: boolean; entries?: Record<string, { t: number; v: unknown }> };
    if (j.off) {
      // 서버 저장소를 꺼 둔 배포: 올릴 곳이 없으니 대기도 없다
      for (const k of [...unsent]) setUnsent(k, false);
      return;
    }
    if (!res.ok || !j.entries) return;
    server = j.entries;
  } catch {
    return;
  }
  const { entries, setMany } = await import("idb-keyval");
  const m = await getTimes();
  const base = await getBase();
  const local = new Map<string, unknown>();
  for (const [k, v] of await entries()) if (typeof k === "string" && k.startsWith(PREFIX)) local.set(k.slice(PREFIX.length), v);
  const pulled = new Map<string, { t: number; v: unknown }>();
  const merged: string[] = [];
  const now = Date.now();
  for (const [k, e] of Object.entries(server)) {
    const lt = m[k] ?? 0;
    const b = base[k];
    // 이 기기도(오프라인에서) 고쳤고 서버도 그 뒤에 다른 기기가 고쳤다: 둘 다 살려 합친다
    if (b !== undefined && local.has(k) && lt > b && e.t > b && lt !== e.t) {
      const v = mergeValues(e.v, local.get(k), lt > e.t ? "local" : "server");
      pulled.set(k, { t: now, v });
      m[k] = now;
      merged.push(k);
      continue;
    }
    if (e.t > lt) {
      pulled.set(k, e);
      m[k] = e.t;
      base[k] = e.t;
    } else if (e.t === lt) base[k] = e.t;
  }
  for (const [k, v] of local) {
    if (merged.includes(k)) continue;
    const s = server[k];
    const lt = m[k] ?? 0;
    if (!s) push(k, v, (m[k] = lt || 1)); // 이 기기에만 있던 데이터 (처음 연결)
    else if (lt > s.t) push(k, v, lt); // 오프라인일 때 고친 것
  }
  for (const k of merged) push(k, pulled.get(k)!.v, now);
  if (pulled.size && !(await get(PRESYNC))) await set(PRESYNC, Object.fromEntries(local));
  // 받는 사이 이 기기에서 고친 키(시각이 바뀐 키)는 서버 값으로 덮지 않는다. 고친 값은 이미 올라갔다
  const pulls = [...pulled].filter(([k, e]) => m[k] === e.t).map(([k, e]) => [PREFIX + k, e.v] as [string, unknown]);
  if (pulls.length) await setMany(pulls);
  await set(TIMES, m);
  await set(BASE, base);
  // 바뀐 키만 다시 읽는다 (전부 비우면 모든 화면이 잠깐 빈 값으로 깜빡인다)
  if (pulls.length) resetStoreCache(pulls.map(([k]) => k.slice(PREFIX.length)));
}

export function writeStored<T>(key: string, v: T) {
  values.set(key, v);
  void set(PREFIX + key, v).catch(() => undefined);
  const t = Date.now();
  void getTimes()
    .then((m) => ((m[key] = t), set(TIMES, m)))
    .catch(() => undefined);
  push(key, v, t);
  emit(key);
}

export function readStored<T>(key: string): T | undefined {
  return values.get(key) as T | undefined;
}

/** 백업 복원 후처럼 저장소를 다시 읽어야 할 때. keys 를 주면 그 키만 */
export function resetStoreCache(keys?: string[]) {
  if (!keys) {
    values.clear();
    loading.clear();
    for (const k of listeners.keys()) emit(k);
    return;
  }
  for (const k of keys) {
    values.delete(k);
    loading.delete(k);
    emit(k);
  }
}

export function useStored<T>(key: string, initial: T | (() => T)) {
  const init = useCallback(() => (typeof initial === "function" ? (initial as () => T)() : initial), [initial]);

  const subscribe = useCallback(
    (cb: () => void) => {
      let s = listeners.get(key);
      if (!s) listeners.set(key, (s = new Set()));
      s.add(cb);
      return () => s!.delete(cb);
    },
    [key],
  );
  const snap = useSyncExternalStore(
    subscribe,
    () => values.get(key) as T | undefined,
    () => undefined,
  );

  useEffect(() => {
    if (!values.has(key)) void load(key, init);
  }, [key, init, snap]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const apply = () => {
        const prev = values.get(key) as T;
        writeStored(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
      };
      // 저장된 값을 읽기 전에 쓰면 덮어쓰게 되므로 먼저 읽는다
      if (values.has(key)) apply();
      else void load(key, init).then(apply);
    },
    [key, init],
  );

  const ready = snap !== undefined;
  // 아직 안 읽혔으면 초기값(시드)을 보여 준다. 쓰기는 ready 이후에만 의미가 있다.
  const value = (ready ? snap : init()) as T;
  return [value, update, ready] as const;
}

/** 로컬 날짜 YYYY-MM-DD */
export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return todayStr(new Date(y!, m! - 1, d! + n));
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** 기기에 저장된 mycodi 데이터를 한 JSON으로 묶는다. */
export async function exportAll(): Promise<{ app: "mycodi"; version: 1; exportedAt: string; data: Record<string, unknown> }> {
  const { entries } = await import("idb-keyval");
  const data: Record<string, unknown> = {};
  for (const [k, v] of await entries()) {
    if (typeof k === "string" && k.startsWith(PREFIX)) data[k.slice(PREFIX.length)] = v;
  }
  return { app: "mycodi", version: 1, exportedAt: new Date().toISOString(), data };
}

/** 백업 JSON을 덮어쓴다. 형식이 다르면 예외를 던진다. */
/** 자주 쓰는 키가 목록인지 객체인지 (기기에 아직 값이 없을 때 백업 값을 거르는 데 쓴다) */
const LISTS = new Set(["closet", "outfits", "orders", "events", "goals", "wishProducts", "recentProducts", "skinProducts", "runLog", "bodyPhotos", "restockWatch", "wishlist", "hairlineChecks", "todayAlertsOff"]);
const OBJECTS = new Set(["profile", "bodyLog", "sleepLog", "stepLog", "fuelLog", "liftLog", "workoutLog", "wearLog", "cycles", "skinLog", "caffeineLog", "missionLog", "hair", "workout"]);
const kindOf = (v: unknown) => (Array.isArray(v) ? "list" : v !== null && typeof v === "object" ? "object" : typeof v);

/** 백업 JSON을 덮어쓴다. 형식이 다르면 예외를 던진다. 모양이 맞지 않는 항목은 건너뛰고 알려 준다 */
export async function importAll(json: unknown): Promise<{ restored: number; skipped: string[] }> {
  const b = json as { app?: string; data?: Record<string, unknown> };
  if (!b || b.app !== "mycodi" || typeof b.data !== "object" || !b.data || Array.isArray(b.data)) throw new Error("mycodi 백업 파일이 아니에요");
  const { setMany, getMany } = await import("idb-keyval");
  const entries = Object.entries(b.data).filter(([k]) => KEY_OK.test(k));
  const cur = await getMany(entries.map(([k]) => PREFIX + k));
  const skipped: string[] = [];
  const pairs: [string, unknown][] = [];
  entries.forEach(([k, v], i) => {
    const want = cur[i] !== undefined ? kindOf(cur[i]) : LISTS.has(k) ? "list" : OBJECTS.has(k) ? "object" : undefined;
    // 지금 값과 모양이 다르면(목록 자리에 객체 등) 덮어쓰지 않는다. 덮으면 서버의 멀쩡한 기록까지 바뀐다
    if (v === null || v === undefined || (want && kindOf(v) !== want)) skipped.push(k);
    else pairs.push([PREFIX + k, v]);
  });
  if (!pairs.length) throw new Error("복원할 수 있는 항목이 없어요");
  await setMany(pairs);
  // 복원한 값은 지금 고친 것으로 보고 서버에도 올린다
  const t = Date.now();
  const m = await getTimes();
  for (const [k, v] of pairs) push(k.slice(PREFIX.length), v, (m[k.slice(PREFIX.length)] = t));
  await set(TIMES, m);
  resetStoreCache();
  return { restored: pairs.length, skipped };
}
