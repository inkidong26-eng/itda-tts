import { describe, expect, it } from "vitest";
import { BRAND, josa, nameWith, pickBrand } from "./brand";

describe("이름 스위치", () => {
  it("기본값은 언제나 잇다 (설정이 없거나 틀려도)", () => {
    for (const v of [undefined, "", "itda", "ITDA", "dueum ", "abc"]) {
      expect(pickBrand(v)).toMatchObject({ key: "itda", en: "ITDA", ko: "잇다", logo: "/logo.png" });
    }
  });

  it("dueum 일 때만 두음", () => {
    expect(pickBrand("dueum")).toMatchObject({ key: "dueum", en: "DUEUM", ko: "두음" });
  });

  it("조사가 이름 받침에 맞는다", () => {
    expect(josa("두음", "으로/로")).toBe("두음으로");
    expect(josa("두음", "이/가")).toBe("두음이");
    expect(josa("두음", "은/는")).toBe("두음은");
    expect(josa("두음", "을/를")).toBe("두음을");
    expect(josa("잇다", "은/는")).toBe("잇다는");
    expect(josa("서울", "으로/로")).toBe("서울로");
  });

  it("문장 속 영문 이름도 읽는 소리대로 조사가 붙는다", () => {
    const itda = pickBrand("itda"), dueum = pickBrand("dueum");
    expect(nameWith(itda, "으로/로")).toBe("ITDA로");
    expect(nameWith(itda, "이/가")).toBe("ITDA가");
    expect(nameWith(itda, "은/는")).toBe("ITDA는");
    expect(nameWith(itda, "을/를")).toBe("ITDA를");
    expect(nameWith(dueum, "으로/로")).toBe("DUEUM으로");
    expect(nameWith(dueum, "이/가")).toBe("DUEUM이");
    expect(nameWith(dueum, "은/는")).toBe("DUEUM은");
    expect(nameWith(dueum, "을/를")).toBe("DUEUM을");
  });

  it("지금 빌드는 잇다", () => {
    expect(BRAND.key).toBe("itda");
  });
});
