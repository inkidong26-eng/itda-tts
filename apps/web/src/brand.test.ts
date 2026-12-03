import { describe, expect, it } from "vitest";
import { BRAND, josa, nameWith, pickBrand } from "./brand";

describe("이름 스위치", () => {
  it("기본값은 언제나 잇다 (설정이 없거나 틀려도)", () => {
    for (const v of [undefined, "", "itda", "ITDA", "gyeot ", "dueum", "abc"]) {
      expect(pickBrand(v)).toMatchObject({ key: "itda", en: "ITDA", ko: "잇다", logo: "/logo.png" });
    }
  });

  it("gyeot 일 때만 곁잇다", () => {
    expect(pickBrand("gyeot")).toMatchObject({ key: "gyeot", en: "GYEOT ITDA", ko: "곁잇다" });
  });

  it("조사가 이름 받침에 맞는다", () => {
    expect(josa("두음", "으로/로")).toBe("두음으로");
    expect(josa("곁잇다", "으로/로")).toBe("곁잇다로");
    expect(josa("곁잇다", "이/가")).toBe("곁잇다가");
    expect(josa("곁잇다", "은/는")).toBe("곁잇다는");
    expect(josa("곁잇다", "을/를")).toBe("곁잇다를");
    expect(josa("잇다", "은/는")).toBe("잇다는");
    expect(josa("서울", "으로/로")).toBe("서울로");
  });

  it("문장 속 영문 이름도 읽는 소리대로 조사가 붙는다", () => {
    const itda = pickBrand("itda"), gyeot = pickBrand("gyeot");
    expect(nameWith(itda, "으로/로")).toBe("ITDA로");
    expect(nameWith(itda, "이/가")).toBe("ITDA가");
    expect(nameWith(itda, "은/는")).toBe("ITDA는");
    expect(nameWith(itda, "을/를")).toBe("ITDA를");
    expect(nameWith(gyeot, "으로/로")).toBe("곁잇다로");
    expect(nameWith(gyeot, "이/가")).toBe("곁잇다가");
    expect(nameWith(gyeot, "은/는")).toBe("곁잇다는");
    expect(nameWith(gyeot, "을/를")).toBe("곁잇다를");
  });

  it("지금 빌드는 잇다", () => {
    expect(BRAND.key).toBe("itda");
  });
});
