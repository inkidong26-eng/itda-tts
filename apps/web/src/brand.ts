// 이름 스위치 (docs/이름변경_설계_DUEUM.md). 화면에 보이는 앱 이름·로고는 여기서만 읽는다.
// 웹 빌드 때 VITE_BRAND=dueum 이면 두음, 그 외(비어 있음 포함)는 언제나 잇다 — 되돌리기는 값만 바꿔 다시 빌드.
// 속 이름(폰 저장 이름 itda.session·대화 기록 "itda"·서버 폴더 등)은 여기와 상관없이 영원히 그대로 둔다.

export type Brand = {
  key: "itda" | "dueum";
  en: string;   // 영문 이름 (예: ITDA)
  ko: string;   // 한글 이름 (예: 잇다)
  logo: string; // 로고 그림 주소
  say: string;  // 문장 속에서 부르는 이름 (잇다 화면은 원래대로 "ITDA로 글을 쓰면")
};

const BRANDS: Record<Brand["key"], Brand> = {
  itda: { key: "itda", en: "ITDA", ko: "잇다", logo: "/logo.png", say: "ITDA" },
  // 두음: 로고 파일은 2단계에서 넣는다. 그 전에는 VITE_BRAND=dueum 으로 빌드하지 않는다
  dueum: { key: "dueum", en: "DUEUM", ko: "두음", logo: "/brand/dueum/logo.png", say: "두음" },
};

/** 이름 뒤 조사를 받침에 맞춘다: josa("두음", "으로/로") → "두음으로", josa("ITDA", "으로/로") → "ITDA로" */
export function josa(word: string, pair: "이/가" | "은/는" | "을/를" | "으로/로"): string {
  const [withBatchim, without] = pair.split("/");
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  // 한글이 아니면(ITDA 등 영문은 "아"로 끝나 읽힘) 받침 없음으로 본다
  if (code < 0 || code > 11171) return word + without;
  const jong = code % 28;
  if (jong === 0) return word + without;
  if (pair === "으로/로" && jong === 8) return word + without; // ㄹ 받침은 "로"
  return word + withBatchim;
}

export function pickBrand(value: string | undefined): Brand {
  return value === "dueum" ? BRANDS.dueum : BRANDS.itda;
}

export const BRAND: Brand = pickBrand(import.meta.env.VITE_BRAND);
