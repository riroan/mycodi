import { loadAppData } from "../src/appdata";
import { FIXTURE_BEAUTY, FIXTURE_CATALOG } from "./fixtures";

// 테스트마다(파일마다) 가짜 상품을 엔진에 붙인다
loadAppData({ catalog: FIXTURE_CATALOG, beauty: FIXTURE_BEAUTY });
