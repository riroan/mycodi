import type { CatalogProduct } from "@mycodi/engine";

export interface Product {
  id: string;
  name: string;
  brand?: string;
  price?: number;
  /** 할인가 */
  salePrice?: number;
  image?: string;
  url: string;
  rating?: number;
  reviews?: number;
  /** 예시 상품이면 옷장에 바로 넣을 수 있게 분류 정보가 함께 온다 */
  catalog?: CatalogProduct;
}

export interface SearchResult {
  /** mcp: 무신사 MCP, mock: 예시 데이터, link: 검색 링크만 */
  mode: "mcp" | "mock" | "link";
  query: string;
  /** 무신사 검색 결과 페이지 */
  searchUrl: string;
  products: Product[];
  tool?: string;
  error?: string;
}

