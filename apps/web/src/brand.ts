// 이름 스위치 (docs/이름변경_설계_DUEUM.md — 12/3 곁잇다로 바뀜). 화면에 보이는 앱 이름·로고는 여기서만 읽는다.
// 웹 빌드 때 VITE_BRAND=gyeot 이면 곁잇다, 그 외(비어 있음 포함)는 언제나 잇다 — 되돌리기는 값만 바꿔 다시 빌드.
// 탭 제목·홈 화면 이름·아이콘·링크 미리보기는 vite.config.ts 의 brandHtml 이 같은 값으로 바꾼다.
// 속 이름(폰 저장 이름 itda.session·대화 기록 "itda"·서버 폴더 등)은 여기와 상관없이 영원히 그대로 둔다.

export type Brand = {
  key: "itda" | "gyeot";
  en: string;    // 영문 이름 (예: ITDA, GYEOT ITDA)
  ko: string;    // 한글 이름 (예: 잇다) — 조사는 이 읽는 소리에 맞춘다
  say: string;   // 문장 속에서 부르는 이름 ("ITDA로 글을 쓰면", "곁잇다로 글을 쓰면")
  logo: string;  // 가로 로고 그림 주소
  logoW: number;
  logoH: number;
  icon?: string; // 동그란 아이콘 — 있으면 홈 왼쪽 위에 아이콘 + 이름 글자로 보인다 (작은 배너는 흐려서)
  flowName?: boolean; // 이름 글자를 갈색→파랑으로 이어지게 (곁잇다 한몸) — index.css .brand-flow
};

const BRANDS: Record<Brand["key"], Brand> = {
  itda: { key: "itda", en: "ITDA", ko: "잇다", say: "ITDA", logo: "/logo.png", logoW: 720, logoH: 199 },
  gyeot: { key: "gyeot", en: "GYEOT ITDA", ko: "곁잇다", say: "곁잇다", logo: "/brand/gyeot/logo.png", logoW: 1074, logoH: 438, icon: "/brand/gyeot/icon-192.png", flowName: true },
};

export function pickBrand(value: string | undefined): Brand {
  return value === "gyeot" ? BRANDS.gyeot : BRANDS.itda;
}

export const BRAND: Brand = pickBrand(import.meta.env.VITE_BRAND);

type Pair = "이/가" | "은/는" | "을/를" | "으로/로";

/** 이름 뒤 조사를 받침에 맞춘다: josa("곁잇다", "으로/로") → "곁잇다로", josa("잇다", "은/는") → "잇다는" */
export function josa(word: string, pair: Pair): string {
  const [withBatchim, without] = pair.split("/");
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return word + without; // 한글이 아니면 받침 없음으로 본다
  const jong = code % 28;
  if (jong === 0) return word + without;
  if (pair === "으로/로" && jong === 8) return word + without; // ㄹ 받침은 "로"
  return word + withBatchim;
}

/** 문장 속 이름 + 조사. 영문 이름이라도 한글로 읽는 소리에 맞춘다: ITDA로(잇다로) · 곁잇다로 */
export function nameWith(b: Brand, pair: Pair): string {
  return b.say + josa(b.ko, pair).slice(b.ko.length);
}

export const sayWith = (pair: Pair) => nameWith(BRAND, pair);
