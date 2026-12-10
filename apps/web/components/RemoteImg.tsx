"use client";
import { useState, type ReactNode } from "react";

/** 쇼핑몰 사진. 출처(Referer)를 보내지 않고, 못 불러오면 fallback(그림)을 보인다 */
export function RemoteImg({ src, alt = "", className, fallback }: { src?: string; alt?: string; className?: string; fallback: ReactNode }) {
  const [bad, setBad] = useState<string>();
  if (!src || bad === src) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(src)} />;
}
