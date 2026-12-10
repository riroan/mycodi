import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { COLOR_KEYS } from "@mycodi/engine";

const MODEL = "claude-opus-5-5";

export function claudeConfigured(): boolean {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

/** 키가 없을 때 예시 동작(규칙으로 어림한 분류·설명)을 쓸지. CLAUDE_MOCK=off 면 기능을 끈다 */
export function claudeMock(): boolean {
  return !claudeConfigured() && process.env.CLAUDE_MOCK !== "off";
}

let client: Anthropic | undefined;
function anthropic(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export class ClaudeRefusal extends Error {}

/** 구조화 출력으로 JSON 한 개를 받는다. 안전 분류기가 거절하면 서버가 다른 모델로 다시 시도한다. */
async function askJson<T>(
  content: Anthropic.Beta.Messages.BetaContentBlockParam[],
  schema: Record<string, unknown>,
  system: string,
): Promise<T> {
  const res = await anthropic().beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    output_config: { effort: "low", format: { type: "json_schema", schema } },
    messages: [{ role: "user", content }],
  });
  if (res.stop_reason === "refusal") throw new ClaudeRefusal("요청이 거절됨");
  const text = res.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") throw new Error("응답에 텍스트가 없음");
  return JSON.parse(text.text) as T;
}

const int15 = { type: "integer", enum: [1, 2, 3, 4, 5] };

const TAG_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["isClothing", "name", "category", "sub", "colors", "warmth", "formality", "material", "tags"],
  properties: {
    isClothing: { type: "boolean" },
    name: { type: "string", description: "짧은 한국어 이름. 색 이름은 빼고 종류와 특징만. 예: 싱글 코트, 케이블 니트, 와이드 슬랙스" },
    category: { type: "string", enum: ["outer", "top", "bottom", "shoes"] },
    sub: {
      type: "string",
      enum: [
        "coat", "padding", "blouson", "jacket", "blazer", "trench", "cardigan", "fleece",
        "tshirt", "longsleeve", "shirt", "knit", "sweatshirt", "hoodie", "polo",
        "jeans", "slacks", "chino", "shorts", "jogger", "cargo",
        "sneakers", "derby", "loafers", "boots", "running", "sandals",
      ],
    },
    colors: { type: "array", items: { type: "string", enum: COLOR_KEYS }, description: "주색이 첫 번째. 1~3개" },
    warmth: { ...int15, description: "1 반팔·반바지·린넨, 2 셔츠·긴팔·청바지, 3 니트·맨투맨·재킷, 4 코트·두꺼운 니트·기모, 5 패딩·헤비 코트" },
    formality: { ...int15, description: "1 트레이닝, 2 캐주얼, 3 스마트 캐주얼, 4 비즈니스, 5 정장" },
    material: { type: "string", description: "보이는 소재. 모르면 빈 문자열" },
    tags: { type: "array", items: { type: "string", enum: ["sport", "rain-bad"] }, description: "sport: 운동용, rain-bad: 스웨이드·린넨 등 비에 약함" },
  },
};

export interface TagResult {
  isClothing: boolean;
  name: string;
  category: "outer" | "top" | "bottom" | "shoes";
  sub: string;
  colors: string[];
  warmth: number;
  formality: number;
  material: string;
  tags: string[];
}

export async function tagGarment(imageBase64: string, mediaType: "image/jpeg" | "image/png" | "image/webp", hint?: string): Promise<TagResult> {
  return askJson<TagResult>(
    [
      { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
      { type: "text", text: `이 사진의 옷 한 벌(또는 신발 한 켤레)을 옷장에 등록할 수 있게 분류해 줘.${hint ? ` 상품명 참고: ${hint}` : ""}` },
    ],
    TAG_SCHEMA,
    "너는 남성복 옷장 정리를 돕는다. 사진 속 주된 아이템 하나만 본다. 옷이나 신발이 아니면 isClothing을 false로 하고 나머지는 가장 가까운 값으로 채운다.",
  );
}

const OUTFIT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["picks"],
  properties: {
    picks: {
      type: "array",
      description: "정확히 3개",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["index", "title", "why"],
        properties: {
          index: { type: "integer", description: "후보 번호" },
          title: { type: "string", description: "코디 이름 8~14자. 예: 단정한 캐멀 출근룩" },
          why: { type: "string", description: "왜 오늘 이 코디인지 한두 문장, 60자 안팎. 기온·자리·색 조합 중 핵심만" },
        },
      },
    },
  },
};

export interface OutfitChoice {
  index: number;
  title: string;
  why: string;
}

export async function chooseOutfits(input: {
  weatherText: string;
  tpoLabel: string;
  profileText: string;
  candidates: string[];
}): Promise<OutfitChoice[]> {
  const list = input.candidates.map((c, i) => `${i}. ${c}`).join("\n");
  const r = await askJson<{ picks: OutfitChoice[] }>(
    [
      {
        type: "text",
        text: `오늘 날씨: ${input.weatherText}\n자리: ${input.tpoLabel}\n나: ${input.profileText}\n\n규칙 엔진이 고른 후보(점수순):\n${list}\n\n이 중 서로 분위기가 다른 3개를 골라 줘.`,
      },
    ],
    OUTFIT_SCHEMA,
    "너는 남성 스타일리스트다. 후보 밖의 옷을 지어내지 않는다. 설명은 친구에게 말하듯 짧고 구체적으로 쓴다.",
  );
  return r.picks.filter((p) => Number.isInteger(p.index) && p.index >= 0 && p.index < input.candidates.length).slice(0, 3);
}

const TONE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["isFace", "tone", "why"],
  properties: {
    isFace: { type: "boolean", description: "얼굴이 또렷하게 보이는 사진인지" },
    tone: { type: "string", enum: ["spring", "summer", "autumn", "winter"] },
    why: { type: "string", description: "피부·눈동자·머리색에서 본 근거 한 문장, 40자 안팎. 외모 평가는 하지 않는다" },
  },
};

export interface ToneResult {
  isFace: boolean;
  tone: "spring" | "summer" | "autumn" | "winter";
  why: string;
}

/** 얼굴 사진으로 퍼스널 컬러(4계절) 어림 */
export async function tonePhoto(imageBase64: string, mediaType: "image/jpeg" | "image/png" | "image/webp"): Promise<ToneResult> {
  return askJson<ToneResult>(
    [
      { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
      { type: "text", text: "이 사람에게 어울리는 퍼스널 컬러 계절 톤을 어림해 줘. 옷 색 고를 때 참고용이야." },
    ],
    TONE_SCHEMA,
    "너는 남성 스타일링을 돕는다. 피부 밑톤(노란 기/붉은 기), 밝기, 눈동자·머리색 대비만 보고 봄웜·여름쿨·가을웜·겨울쿨 중 하나를 고른다. 조명 탓에 확실치 않으면 가장 가까운 것을 고르고 근거에 조명 이야기를 넣는다. 외모·나이·인종 등 다른 판단은 하지 않는다. 얼굴이 안 보이면 isFace를 false로.",
  );
}
