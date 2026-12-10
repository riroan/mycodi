/**
 * 키·몸무게로 어울리는 핏과 실루엣 팁. 체형 진단이 아니라 흔한 스타일링 원칙을 고른다.
 */
export interface FitGuide {
  /** 예: "작은 키 · 마른 체형" */
  label: string;
  fit: { top: string; bottom: string; outer: string };
  tips: string[];
}

export function fitGuide(height?: number, weight?: number): FitGuide | undefined {
  if (!height || !weight || height < 140 || weight < 35) return undefined;
  const bmi = weight / (height / 100) ** 2;
  const tall = height >= 182 ? "큰 키" : height < 170 ? "작은 키" : "보통 키";
  const build = bmi < 19.5 ? "마른 체형" : bmi < 25 ? "보통 체형" : "덩치 있는 체형";
  const tips: string[] = [];
  let top = "레귤러핏";
  let bottom = "스트레이트·테이퍼드";
  let outer = "엉덩이를 덮는 기장";

  if (tall === "작은 키") {
    tips.push("상하의 색을 비슷하게(원톤) 맞추면 세로로 길어 보여요");
    tips.push("바지는 밑단이 신발에 쌓이지 않게 기장을 맞추세요. 크롭·테이퍼드가 유리해요");
    outer = "허리~골반 기장 (블루종·숏패딩·크롭 재킷)";
    bottom = "테이퍼드·크롭 (복숭아뼈 위 기장)";
  } else if (tall === "큰 키") {
    tips.push("롱코트·와이드 팬츠처럼 기장 있는 옷이 잘 받아요");
    tips.push("상하의 색 대비를 줘도 균형이 무너지지 않아요. 레이어드로 길이를 나눠 보세요");
    outer = "무릎 근처 롱코트도 잘 어울려요";
    bottom = "세미와이드·와이드";
  }
  if (build === "마른 체형") {
    tips.push("니트·스웨트처럼 두께감 있는 소재와 레이어드로 부피를 더하세요");
    tips.push("오버핏은 한 치수 업까지만. 너무 크면 옷에 묻혀 보여요");
    top = "세미오버핏 (어깨선이 살짝 내려오는 정도)";
  } else if (build === "덩치 있는 체형") {
    tips.push("상의는 진한 색, 가디건·오픈 셔츠처럼 세로선이 생기는 겹쳐 입기가 좋아요");
    tips.push("너무 붙지도 너무 크지도 않은 레귤러핏이 가장 정돈돼 보여요. 큰 무늬는 피하기");
    top = "레귤러핏 (몸에 붙지 않게, 어깨선은 맞게)";
    if (tall !== "작은 키") bottom = "스트레이트 (허벅지 여유 있게)";
  } else {
    tips.push("어깨선이 맞는 레귤러핏을 기준으로, 아이템 하나만 오버핏으로 섞으면 자연스러워요");
  }
  return { label: `${tall} · ${build}`, fit: { top, bottom, outer }, tips };
}
