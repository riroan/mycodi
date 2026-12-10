export interface StretchStep {
  name: string;
  sec: number;
  cue: string;
  /** 좌우 따로 (시간은 한쪽 기준, 실제로는 두 번) */
  sides?: boolean;
}

export interface StretchRoutine {
  key: string;
  title: string;
  when: string;
  steps: StretchStep[];
}

export const STRETCH_ROUTINES: StretchRoutine[] = [
  {
    key: "desk",
    title: "앉아서 굳은 몸 풀기",
    when: "오래 앉아 있었던 날",
    steps: [
      { name: "목 옆 늘리기", sec: 30, cue: "귀를 어깨 쪽으로, 반대 어깨는 아래로 누르기", sides: true },
      { name: "가슴 열기", sec: 40, cue: "문틀에 팔을 대고 몸을 앞으로 기울여 가슴 앞쪽 늘리기" },
      { name: "고양이-소", sec: 45, cue: "네발 자세에서 숨 내쉬며 등 말고, 들이쉬며 가슴 내밀기" },
      { name: "엉덩이 굴곡근", sec: 40, cue: "런지 자세로 뒷무릎을 바닥에, 골반을 앞으로 밀기", sides: true },
      { name: "비둘기 자세", sec: 40, cue: "앞다리를 접어 엉덩이 바깥쪽 늘리기", sides: true },
      { name: "아이 자세", sec: 45, cue: "무릎 꿇고 팔을 앞으로 길게 뻗어 등 전체 늘리기" },
    ],
  },
  {
    key: "post",
    title: "운동 후 정리 운동",
    when: "근력 운동을 마친 뒤",
    steps: [
      { name: "햄스트링", sec: 40, cue: "한 다리를 앞으로 뻗고 허리를 편 채 상체 숙이기", sides: true },
      { name: "대퇴사두", sec: 30, cue: "서서 발목을 잡아 엉덩이 쪽으로 당기기", sides: true },
      { name: "광배근", sec: 30, cue: "기둥을 잡고 엉덩이를 뒤로 빼며 옆구리 늘리기", sides: true },
      { name: "삼두·어깨", sec: 30, cue: "팔꿈치를 머리 뒤로 접고 반대 손으로 지그시", sides: true },
      { name: "종아리", sec: 30, cue: "벽을 밀며 뒷발 뒤꿈치를 바닥에 붙이기", sides: true },
      { name: "누워서 숨 고르기", sec: 60, cue: "4초 들이쉬고 6초 내쉬기" },
    ],
  },
  {
    key: "morning",
    title: "아침 3분 깨우기",
    when: "일어나자마자",
    steps: [
      { name: "기지개", sec: 30, cue: "누운 채 손끝과 발끝을 멀리 뻗기" },
      { name: "무릎 당기기", sec: 30, cue: "누워서 두 무릎을 가슴으로, 허리 바닥에 붙이기" },
      { name: "누워서 비틀기", sec: 30, cue: "무릎을 한쪽으로 넘기고 시선은 반대쪽", sides: true },
      { name: "스쿼트 10회", sec: 40, cue: "천천히 앉았다 일어나며 몸에 열 내기" },
      { name: "팔 돌리기", sec: 30, cue: "앞으로 10번, 뒤로 10번 크게" },
    ],
  },
];

/** 좌우를 펼친 실제 진행 순서 */
export function expandSteps(r: StretchRoutine): { name: string; sec: number; cue: string; side?: "왼쪽" | "오른쪽" }[] {
  return r.steps.flatMap((s) =>
    s.sides
      ? [
          { name: s.name, sec: s.sec, cue: s.cue, side: "왼쪽" as const },
          { name: s.name, sec: s.sec, cue: s.cue, side: "오른쪽" as const },
        ]
      : [{ name: s.name, sec: s.sec, cue: s.cue }],
  );
}

export const routineSeconds = (r: StretchRoutine) => expandSteps(r).reduce((a, s) => a + s.sec, 0);
