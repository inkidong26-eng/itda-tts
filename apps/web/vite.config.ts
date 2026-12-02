import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// 이름 스위치 (src/brand.ts 와 짝): VITE_BRAND=dueum 일 때만 index.html 의 탭 제목·홈 화면 이름·아이콘·링크 미리보기를 두음 것으로.
// 잇다(기본)일 때는 index.html 을 한 글자도 바꾸지 않는다. 하나라도 못 찾으면 빌드를 멈춘다(반쯤 바뀐 화면 방지).
function brandHtml(brand: string | undefined): Plugin {
  const DUEUM: [string, string][] = [
    ["<title>ITDA 잇다</title>", "<title>DUEUM 두음</title>"],
    ['href="/favicon.png"', 'href="/brand/dueum/favicon.png"'],
    ['href="/apple-touch-icon.png"', 'href="/brand/dueum/apple-touch-icon.png"'],
    ['href="/manifest.webmanifest"', 'href="/brand/dueum/manifest.webmanifest"'],
    ['name="apple-mobile-web-app-title" content="잇다"', 'name="apple-mobile-web-app-title" content="DUEUM"'],
    ['property="og:site_name" content="ITDA 잇다"', 'property="og:site_name" content="DUEUM 두음"'],
    ['property="og:title" content="ITDA 잇다"', 'property="og:title" content="DUEUM 두음"'],
    ['content="https://itda.gyeot.ai.kr/"', 'content="https://dueum.gyeot.ai.kr/"'],
    ['content="https://itda.gyeot.ai.kr/og-image.png?v=3"', 'content="https://dueum.gyeot.ai.kr/brand/dueum/og-image.png?v=1"'],
  ];
  return {
    name: "brand-html",
    transformIndexHtml(html) {
      if (brand !== "dueum") return html;
      for (const [from, to] of DUEUM) {
        if (html.split(from).length !== 2) throw new Error(`brand-html: index.html 에서 찾지 못함: ${from}`);
        html = html.replace(from, to);
      }
      return html;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), brandHtml(loadEnv(mode, ".", "VITE_").VITE_BRAND)],
  server: {
    // 실제 폰 시험용 임시 https 주소(cloudflared)를 허용 — 개발 서버에만 적용
    allowedHosts: [".trycloudflare.com"],
    // 개발 중에는 /api 를 내 컴퓨터의 API 서버로 넘긴다 (폰에서 시험할 때 주소 하나로 충분)
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", ws: true, rewrite: (p) => p.replace(/^\/api/, "") }, // ws: 링크 통화
    },
  },
}));
