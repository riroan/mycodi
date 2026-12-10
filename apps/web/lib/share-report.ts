"use client";
import type { WeeklyReport } from "@mycodi/engine";

/** 주간 리포트를 1080×1350 PNG 카드로 그린다 (인스타 세로 비율). 색은 지금 테마의 CSS 변수에서 읽는다. */
export async function drawReportCard(r: WeeklyReport, range: string): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const v = (k: string, d: string) => css.getPropertyValue(k).trim() || d;
  const bg = v("--bg", "#faf9f7");
  const card = v("--card", "#ffffff");
  const ink = v("--ink", "#111111");
  const mute = v("--mute", "#6b6b6b");
  const panel = v("--panel", "#efeeeb");
  const ac = v("--ac", "#2340ff");
  const acbg = v("--acbg", "#e8ebff");
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  if (document.fonts?.ready) await document.fonts.ready;

  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  const text = (s: string, x: number, y: number, size: number, color: string, weight = 400, align: CanvasTextAlign = "left") => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };

  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  rr(60, 60, W - 120, H - 120, 56, card);

  const L = 120;
  const R = W - 120;
  text("mycodi · 주간 리포트", L, 170, 34, mute, 600);
  text(range, L, 236, 52, ink, 700);

  text("자기관리 점수", L, 340, 32, mute, 500);
  text(String(r.score), L - 6, 520, 200, ink, 800);
  g.font = `800 200px ${font}`;
  const sw = g.measureText(String(r.score)).width;
  text("/ 100", L + sw + 16, 520, 44, mute, 500);

  // 항목 막대
  let y = 620;
  for (const p of r.parts) {
    text(p.label, L, y, 34, ink, 500);
    text(`${p.got}/${p.max}`, R, y, 34, mute, 500, "right");
    rr(L, y + 20, R - L, 14, 7, panel);
    if (p.got > 0) rr(L, y + 20, Math.max(14, ((R - L) * p.got) / p.max), 14, 7, ink);
    y += 92;
  }

  // 하이라이트 칩
  y += 10;
  let x = L;
  g.font = `600 32px ${font}`;
  for (const h of r.highlights.slice(0, 4)) {
    const w = g.measureText(h).width + 56;
    if (x + w > R) {
      x = L;
      y += 78;
    }
    if (y > H - 200) break;
    rr(x, y, w, 62, 31, acbg);
    text(h, x + 28, y + 42, 32, ac, 600);
    x += w + 14;
  }

  text("내 옷장·피부·운동·수면을 한곳에서", W / 2, H - 100, 28, mute, 400, "center");

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("이미지를 만들지 못했어요"))), "image/png"));
}

/** 공유 시트가 되면 공유, 아니면 내려받기. 반환: 무엇을 했는지 */
export async function shareReport(r: WeeklyReport, range: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await drawReportCard(r, range);
  const file = new File([blob], `mycodi-${r.start}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `주간 리포트 ${range}` });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
