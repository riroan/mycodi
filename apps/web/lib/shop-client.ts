"use client";
import { searchCatalog, type Category } from "@mycodi/engine";
import { catalogToProduct, musinsaSearchUrl, type SearchResult } from "./shop-types";

/**
 * 상품 검색. 서버(무신사 MCP 또는 예시 데이터)에 묻고,
 * 오프라인이거나 서버가 안 되면 앱에 들어 있는 예시 상품으로 찾는다.
 */
export async function searchProducts(q: string, cat?: Category | string): Promise<SearchResult> {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  if (cat) sp.set("cat", cat);
  try {
    const r = await fetch(`/api/musinsa/search?${sp}`);
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as SearchResult;
  } catch {
    const products = searchCatalog(q, { category: (cat || undefined) as Category | undefined, limit: 12 }).map(catalogToProduct);
    return { mode: "mock", query: q, searchUrl: musinsaSearchUrl(q), products, error: "offline" };
  }
}
