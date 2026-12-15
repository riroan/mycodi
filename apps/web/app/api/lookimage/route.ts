import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { crossSite, readJsonLimited } from "@/lib/guard";

export const dynamic = "force-dynamic";

/**
 * 착장 이미지: 룩의 옷 사진 여러 장을 OpenAI 이미지 모델에 넣어 한 사람이 입은 전신 사진을 만든다.
 * 같은 사진 조합은 PVC(/data/lookimages)에 저장해 두고 다시 만들지 않는다 (장당 과금이라).
 */
const MODEL = "gpt-image-2";
const DIR = path.join(process.env.MYCODI_DATA_DIR ?? "/data", "lookimages");
// 서버가 받아 오는 사진 주소는 상품 사진 호스트로만 (SSRF 방지)
const HOSTS = new Set(["image.msscdn.net", "yemomile.com", "kream-phinf.pstatic.net", "image.uniqlo.com"]);
const DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const Img = z
  .string()
  .max(4_000_000)
  .refine((s) => {
    if (DATA_URL.test(s)) return true;
    try {
      const u = new URL(s);
      return u.protocol === "https:" && HOSTS.has(u.hostname);
    } catch {
      return false;
    }
  }, "허용하지 않는 사진 주소");
const Body = z.object({
  images: z.array(Img).min(2).max(6),
  // 사진마다 어떤 옷을 쓰라는 설명 (사진 속 다른 옷·소품을 따라 그리지 않게)
  labels: z.array(z.string().max(160)).max(6).optional(),
  styling: z.string().max(300).optional(),
  // 이미 있어도 새로 만든다 (다시 만들기)
  force: z.boolean().optional(),
  dry: z.boolean().optional(),
});

// 입는 법이 있으면 키에 넣는다 (없으면 예전 키 그대로)
const keyOf = (images: string[], styling?: string) =>
  createHash("sha256").update(images.join("\n") + (styling ? `\n#${styling}` : "")).digest("hex").slice(0, 32);
const fileOf = (key: string) => path.join(DIR, `${key}.png`);
// v: 파일 시각. 다시 만들면 주소가 바뀌어 브라우저 캐시를 피한다
const mtimeOf = (key: string) => stat(fileOf(key)).then((s) => Math.floor(s.mtimeMs), () => 0);
const urlOf = async (key: string) => `/api/lookimage?k=${key}&v=${await mtimeOf(key)}`;

async function exists(key: string) {
  return readFile(fileOf(key)).then(
    () => true,
    () => false,
  );
}

async function toBlob(src: string): Promise<Blob> {
  if (src.startsWith("data:")) {
    const [head, b64] = src.split(",");
    return new Blob([Buffer.from(b64!, "base64")], { type: head!.slice(5, head!.indexOf(";")) });
  }
  const res = await fetch(src, { signal: AbortSignal.timeout(10_000), redirect: "error" });
  if (!res.ok) throw new Error(`사진을 받지 못했어요 (${res.status})`);
  const type = res.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
  return new Blob([await res.arrayBuffer()], { type });
}

const PROMPT = `Create one realistic full-body fashion photo of a single adult East Asian man wearing ALL of the garments and shoes shown in the reference images together as one outfit.
Keep each item's color, fabric, pattern and silhouette faithful to its reference photo. Ignore the people, backgrounds and props in the reference photos.
Natural standing pose, front view, head to toe visible including the shoes, plain light grey studio background, soft even light. No text, no added logos.
Do not add hats, beanies, bags, glasses, jewelry or any other accessory. Do not copy the pose, framing or background of any reference photo.`;

function promptFor(labels?: string[], styling?: string): string {
  const lines = [PROMPT];
  if (labels?.length) {
    lines.push("Each reference image is for exactly ONE item. Take only that item from it and ignore everything else in that photo (other garments, people, accessories):");
    labels.forEach((l, i) => lines.push(`Image ${i + 1}: ${l}`));
  }
  if (styling) lines.push(`Style it exactly like this (how each piece is worn): ${styling}`);
  return lines.join("\n");
}

async function generate(images: string[], key: string, styling?: string, labels?: string[]): Promise<void> {
  const form = new FormData();
  form.append("model", MODEL);
  form.append("prompt", promptFor(labels, styling));
  form.append("quality", "medium");
  form.append("size", "1024x1536");
  const blobs = await Promise.all(images.map(toBlob));
  blobs.forEach((b, i) => form.append("image[]", b, `item${i}.${b.type.split("/")[1] ?? "jpg"}`));
  const res = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: form,
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) {
    console.error(`[lookimage] OpenAI ${res.status}`, (await res.text()).slice(0, 500));
    throw new Error(res.status === 429 ? "잠시 후 다시 시도해 주세요" : `이미지를 만들지 못했어요 (${res.status})`);
  }
  const json = (await res.json()) as { data?: { b64_json?: string }[] };
  const b64 = json.data?.[0]?.b64_json;
  if (!b64) throw new Error("이미지를 받지 못했어요");
  await mkdir(DIR, { recursive: true });
  await writeFile(fileOf(key), Buffer.from(b64, "base64"));
}

// 같은 조합을 연달아 눌러도 한 번만 과금되게
const inflight = new Map<string, Promise<void>>();

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("k");
  // k 없이 부르면 만들어 둔 이미지 목록 (룩북 카드가 한 번에 확인)
  if (key === null) {
    const names = await readdir(DIR).catch(() => [] as string[]);
    const keys = names.filter((n) => /^[0-9a-f]{32}\.png$/.test(n)).map((n) => n.slice(0, 32));
    const v = Object.fromEntries(await Promise.all(keys.map(async (k) => [k, await mtimeOf(k)] as const)));
    return Response.json({ keys, v }, { headers: { "Cache-Control": "no-store" } });
  }
  if (!/^[0-9a-f]{32}$/.test(key)) return new Response("bad key", { status: 400 });
  try {
    const png = await readFile(fileOf(key));
    return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("not found", { status: 404 });
  }
}

export async function POST(req: Request) {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  const read = await readJsonLimited(req, 30 * 1024 * 1024);
  if (!read.ok) return read.res;
  const parsed = Body.safeParse(read.value);
  if (!parsed.success) return Response.json({ error: "요청 형식 오류" }, { status: 400 });
  const { images, labels, styling, force, dry } = parsed.data;
  const key = keyOf(images, styling);
  if (!force && (await exists(key))) return Response.json({ url: await urlOf(key) });
  if (dry) return Response.json({ url: null });
  if (!process.env.OPENAI_API_KEY) return Response.json({ error: "OPENAI_API_KEY가 없어 착장 이미지를 만들 수 없어요" }, { status: 503 });
  try {
    let job = inflight.get(key);
    if (!job) {
      job = generate(images, key, styling, labels).finally(() => inflight.delete(key));
      inflight.set(key, job);
    }
    await job;
    return Response.json({ url: await urlOf(key) });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "이미지를 만들지 못했어요" }, { status: 502 });
  }
}
