"use client";
import { get, set } from "idb-keyval";
import { useCallback, useEffect, useSyncExternalStore } from "react";

/**
 * 기기 안(IndexedDB)에 저장하는 상태. 같은 key를 쓰는 모든 컴포넌트가 한 값을 공유한다.
 * 프로토타입이라 서버 DB 없이 동작하고, iOS가 오래 안 쓴 사이트 데이터를 지울 수 있어
 * 내 정보 > 백업으로 내보내기를 제공한다.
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

export function writeStored<T>(key: string, v: T) {
  values.set(key, v);
  void set(PREFIX + key, v).catch(() => undefined);
  emit(key);
}

export function readStored<T>(key: string): T | undefined {
  return values.get(key) as T | undefined;
}

/** 백업 복원 후처럼 저장소를 통째로 다시 읽어야 할 때 */
export function resetStoreCache() {
  values.clear();
  loading.clear();
  for (const k of listeners.keys()) emit(k);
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
export async function importAll(json: unknown): Promise<number> {
  const b = json as { app?: string; data?: Record<string, unknown> };
  if (!b || b.app !== "mycodi" || typeof b.data !== "object" || !b.data) throw new Error("mycodi 백업 파일이 아니에요");
  const { setMany } = await import("idb-keyval");
  const pairs = Object.entries(b.data).map(([k, v]) => [PREFIX + k, v] as [string, unknown]);
  await setMany(pairs);
  resetStoreCache();
  return pairs.length;
}
