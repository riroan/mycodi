import "server-only";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { searchCatalog, type Category } from "@mycodi/engine";

export type { Product, SearchResult } from "./shop-types";
import type { Product, SearchResult } from "./shop-types";

export function musinsaSearchUrl(query: string): string {
  return `https://www.musinsa.com/search/goods?keyword=${encodeURIComponent(query)}`;
}

export function mcpConfigured(): boolean {
  return !!process.env.MUSINSA_MCP_URL;
}

/** MCP가 없을 때 예시 상품으로 대신한다. MUSINSA_MOCK=off 면 링크만. */
export function mockEnabled(): boolean {
  return !mcpConfigured() && process.env.MUSINSA_MOCK !== "off";
}

function mockSearch(query: string, category?: Category): SearchResult {
  const products: Product[] = searchCatalog(query, { category, limit: 12 }).map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    price: p.price,
    salePrice: p.salePrice,
    rating: p.rating,
    reviews: p.reviews,
    // 예시 상품이라 실제 상품 페이지가 없어 무신사 검색 결과로 보낸다.
    url: musinsaSearchUrl(p.name.replace(/\s\S+$/, "")),
    catalog: p,
  }));
  return { mode: "mock", query, searchUrl: musinsaSearchUrl(query), products };
}

async function connect(): Promise<Client> {
  const url = process.env.MUSINSA_MCP_URL;
  if (!url) throw new Error("MUSINSA_MCP_URL이 설정되지 않음");
  const headers: Record<string, string> = {};
  if (process.env.MUSINSA_MCP_AUTH) headers.Authorization = process.env.MUSINSA_MCP_AUTH;
  const client = new Client({ name: "mycodi", version: "0.1.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers } }));
  return client;
}

export async function listTools() {
  const client = await connect();
  try {
    const { tools } = await client.listTools();
    return tools.map((t) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema }));
  } finally {
    await client.close();
  }
}

type Json = unknown;

function pick(o: Record<string, Json>, keys: string[]): Json {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return undefined;
}

function toNumber(v: Json): number | undefined {
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[^\d.]/g, ""));
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }
  return undefined;
}

function toUrl(v: Json): string | undefined {
  if (typeof v !== "string" || !v) return undefined;
  if (v.startsWith("//")) return "https:" + v;
  if (v.startsWith("/")) return "https://www.musinsa.com" + v;
  return v;
}

/** 응답 JSON 안에서 상품처럼 보이는 객체 배열을 찾는다. 서버마다 모양이 달라서 키 이름으로 추정한다. */
function findArray(v: Json, depth = 0): Record<string, Json>[] | undefined {
  if (depth > 5 || v === null || typeof v !== "object") return undefined;
  if (Array.isArray(v)) {
    if (v.length > 0 && v.every((x) => x && typeof x === "object" && !Array.isArray(x))) return v as Record<string, Json>[];
    for (const x of v) {
      const f = findArray(x, depth + 1);
      if (f) return f;
    }
    return undefined;
  }
  for (const x of Object.values(v as Record<string, Json>)) {
    const f = findArray(x, depth + 1);
    if (f) return f;
  }
  return undefined;
}

export function normalizeProducts(payload: Json): Product[] {
  const arr = findArray(payload) ?? [];
  const out: Product[] = [];
  for (const o of arr) {
    const name = pick(o, ["goodsName", "productName", "name", "title"]);
    if (typeof name !== "string") continue;
    const id = String(pick(o, ["goodsNo", "productId", "goodsId", "id", "no"]) ?? name);
    const brandRaw = pick(o, ["brandName", "brand", "brandNameKr"]);
    const brand = typeof brandRaw === "string" ? brandRaw : brandRaw && typeof brandRaw === "object" ? (pick(brandRaw as Record<string, Json>, ["name", "brandName"]) as string | undefined) : undefined;
    const url = toUrl(pick(o, ["goodsLinkUrl", "goodsUrl", "productUrl", "url", "link"])) ?? (/^\d+$/.test(id) ? `https://www.musinsa.com/products/${id}` : undefined);
    if (!url) continue;
    out.push({
      id,
      name,
      brand,
      price: toNumber(pick(o, ["finalPrice", "salePrice", "price", "normalPrice"])),
      image: toUrl(pick(o, ["thumbnail", "thumbnailUrl", "imageUrl", "image", "goodsImage", "img"])),
      url,
    });
  }
  return out;
}

function queryArgName(schema: { properties?: Record<string, { type?: string }>; required?: string[] } | undefined): string {
  const props = schema?.properties ?? {};
  for (const k of ["query", "keyword", "q", "search", "searchKeyword", "text"]) if (k in props) return k;
  const req = (schema?.required ?? []).find((k) => props[k]?.type === "string");
  return req ?? Object.keys(props).find((k) => props[k]?.type === "string") ?? "query";
}

export async function searchMusinsa(query: string, category?: Category): Promise<SearchResult> {
  const searchUrl = musinsaSearchUrl(query);
  if (mockEnabled()) return mockSearch(query, category);
  if (!mcpConfigured()) return { mode: "link", query, searchUrl, products: [] };
  let client: Client | undefined;
  try {
    client = await connect();
    const { tools } = await client.listTools();
    const wanted = process.env.MUSINSA_MCP_SEARCH_TOOL;
    const tool = wanted ? tools.find((t) => t.name === wanted) : tools.find((t) => /search/i.test(t.name)) ?? tools[0];
    if (!tool) throw new Error("검색 도구를 찾지 못함");
    const arg = queryArgName(tool.inputSchema as Parameters<typeof queryArgName>[0]);
    const res = await client.callTool({ name: tool.name, arguments: { [arg]: query } });
    let payload: Json = res.structuredContent;
    if (!payload && Array.isArray(res.content)) {
      const texts = (res.content as { type: string; text?: string }[]).filter((c) => c.type === "text").map((c) => c.text ?? "");
      for (const t of texts) {
        try {
          payload = JSON.parse(t);
          break;
        } catch {
          /* 텍스트 응답이면 건너뜀 */
        }
      }
    }
    return { mode: "mcp", query, searchUrl, products: normalizeProducts(payload).slice(0, 12), tool: tool.name };
  } catch (e) {
    return { mode: "link", query, searchUrl, products: [], error: e instanceof Error ? e.message : String(e) };
  } finally {
    await client?.close().catch(() => undefined);
  }
}
