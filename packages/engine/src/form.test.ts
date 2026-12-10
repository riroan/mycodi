import { describe, expect, it } from "vitest";
import { formGuide } from "./form";

describe("form guide", () => {
  it("picks the movement pattern from the name", () => {
    expect(formGuide("루마니안 데드리프트").pattern).toContain("힙 힌지");
    expect(formGuide("레그프레스").pattern).toContain("머신");
    expect(formGuide("레그 레이즈").pattern).toBe("복근 말기");
    expect(formGuide("레그컬").pattern).toContain("햄스트링");
    expect(formGuide("덤벨 컬").pattern).toContain("이두");
    expect(formGuide("케이블 푸시다운").pattern).toContain("삼두");
    expect(formGuide("덤벨 숄더 프레스").pattern).toBe("머리 위로 밀기");
    expect(formGuide("인클라인 덤벨 프레스").pattern).toContain("가슴");
    expect(formGuide("덤벨 로우(물병 가능)").pattern).toContain("수평");
    expect(formGuide("불가리안 스플릿 스쿼트").pattern).toBe("한 발 앉기");
    expect(formGuide("리버스 플라이").pattern).toBe("팔 벌려 들기");
    expect(formGuide("싱글 레그 힙 브리지").pattern).toBe("엉덩이 밀기");
    expect(formGuide("인터벌 10분").pattern).toBe("기본");
  });

  it("uses specific cues for big lifts and gives a video search", () => {
    const b = formGuide("벤치프레스");
    expect(b.cues[1]).toContain("명치");
    expect(b.breath).toBeTruthy();
    expect(b.muscles).toContain("가슴");
    expect(b.video).toContain(encodeURIComponent("벤치프레스 자세"));
  });
});
