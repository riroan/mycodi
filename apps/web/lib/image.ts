"use client";

/** 사진을 긴 변 maxSide px JPEG data URL로 줄인다. iPhone 사진(4~8MB)을 그대로 저장하지 않기 위해. */
export async function resizeImage(file: File, maxSide = 900, quality = 0.82): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas를 쓸 수 없음");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * 사진 가운데(배경을 덜 타게)에서 주색을 뽑는다. 예시 분류에 쓴다.
 * 흰 배경·아주 밝은 픽셀은 빼고, 비슷한 색을 묶어 많은 순으로.
 */
export async function imagePalette(dataUrl: string): Promise<{ palette: [number, number, number][]; aspect: number }> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const W = 48;
  const H = Math.max(1, Math.round((W * img.height) / img.width));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { palette: [], aspect: img.height / img.width };
  ctx.drawImage(img, 0, 0, W, H);
  const { data } = ctx.getImageData(Math.round(W * 0.2), Math.round(H * 0.2), Math.round(W * 0.6), Math.round(H * 0.6));
  const bins = new Map<string, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
    if (r > 235 && g > 235 && b > 235) continue; // 배경
    const k = `${r >> 5},${g >> 5},${b >> 5}`;
    const e = bins.get(k) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n++;
    e.r += r;
    e.g += g;
    e.b += b;
    bins.set(k, e);
  }
  const sorted = [...bins.values()].sort((a, b) => b.n - a.n);
  // 주색의 1/4도 안 되는 색은 가장자리 번짐으로 보고 뺀다
  const palette = sorted
    .filter((e) => e.n >= sorted[0]!.n / 4)
    .slice(0, 3)
    .map((e) => [Math.round(e.r / e.n), Math.round(e.g / e.n), Math.round(e.b / e.n)] as [number, number, number]);
  return { palette, aspect: img.height / img.width };
}
