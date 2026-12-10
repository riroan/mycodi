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
  /** 앱 데이터 상품이면 옷장에 바로 넣을 수 있게 분류 정보가 함께 온다 */
  catalog?: CatalogProduct;
  /** 찜한 날과 그때 가격 (가격 추적용) */
  wishedOn?: string;
  wishPrice?: number;
}

export interface SearchResult {
  /** mcp: 무신사 MCP, mock: 앱 데이터(/data)의 실제 상품, link: 검색 링크만 */
  mode: "mcp" | "mock" | "link";
  query: string;
  /** 무신사 검색 결과 페이지 */
  searchUrl: string;
  products: Product[];
  tool?: string;
  error?: string;
}


export function musinsaSearchUrl(query: string): string {
  return `https://www.musinsa.com/search/goods?keyword=${encodeURIComponent(query)}`;
}

/** 카탈로그 상품 → 화면용 상품. 상품 페이지 주소가 없으면 무신사 검색 결과로 보낸다. */
export function catalogToProduct(p: CatalogProduct): Product {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    price: p.price,
    salePrice: p.salePrice,
    rating: p.rating,
    reviews: p.reviews,
    url: p.url ?? musinsaSearchUrl(p.name.replace(/\s\S+$/, "")),
    image: p.image,
    catalog: p,
  };
}
