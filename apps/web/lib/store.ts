"use client";
import { get, set } from "idb-keyval";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 기기 안(IndexedDB)에 저장하는 상태. 프로토타입용이라 서버 DB 없이 동작한다.
 * iOS는 오래 안 쓴 사이트 데이터를 지울 수 있어서, 정식 버전에서는 서버 저장으로 옮긴다.
 */
export function useStored<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const initialRef = useRef(initial);

  useEffect(() => {
    let alive = true;
    get<T>("mycodi:" + key)
      .then((v) => {
        if (!alive) return;
        if (v !== undefined) setValue(v);
        else {
          const init = initialRef.current;
          const seeded = typeof init === "function" ? (init as () => T)() : init;
          setValue(seeded);
          void set("mycodi:" + key, seeded);
        }
        setReady(true);
      })
      .catch(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        void set("mycodi:" + key, v).catch(() => undefined);
        return v;
      });
    },
    [key],
  );

  return [value, update, ready] as const;
}

/** 로컬 날짜 YYYY-MM-DD */
export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
