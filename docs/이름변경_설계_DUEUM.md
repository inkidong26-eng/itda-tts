# ITDA → DUEUM 이름 바꾸기 설계 (2026-12-02, 승인 대기)

> 상태: 설계만. 코드는 아직 바꾸지 않음. 수정은 사용자 승인 후.
> 원칙: 충돌 0, 안전 최우선, 언제든 ITDA 로 되돌릴 수 있게.

## 0. 핵심 원칙 — 보이는 이름만 바꾸고, 속 이름은 그대로

"ITDA/잇다"는 59개 파일에 있다. 세 종류로 나눠 다르게 다룬다.

| 종류 | 예 | 바꾸면 | 결정 |
|---|---|---|---|
| A. 화면에 보이는 이름 | 첫 화면 "잇다", 로고, 탭 제목, 공유 문구, 도움말 | 바꿔야 함 | 스위치로 바꿈 |
| B. 속 이름 (사용자 눈에 안 보임) | 폰 저장 이름, 대화 기록 저장소, DB 파일, 서버 폴더, 깃 저장소 | 전원 로그아웃·기록 사라짐·백업/배포 고장 | 절대 안 바꿈 |
| C. 주소 | itda.gyeot.ai.kr | 링크·설치 앱·로그인 끊김 | 없애지 않고 새 주소 추가만 |

### B. 절대 바꾸지 않는 속 이름 (영원히 ITDA)
- 폰 저장 이름(localStorage): `itda.session`(storage/local.ts), `itda.view`(storage/settings.ts),
  `itda.translateConsent`(lib/languages.ts), `itda.stayInApp`(main.tsx), `itda.admin`(AdminPage.tsx)
- 대화 기록 저장소(IndexedDB): `"itda"`(storage/history.ts)
- 화면 효과 이름(CSS): `itda-blink`, `itda-new`, `itda-bob` 등 (index.css, 보이지 않음)
- 서버: DB 파일 `itda.db`, `/opt/itda`, `/opt/itda-backup`, `/etc/cron.d/itda-backup`, 기록 이름 `itda.api` 등
- 깃 저장소 `itda-tts` (GPU 시작 스크립트 pod_start.sh·서버 setup 이 이 이름으로 받음)
- RunPod: 템플릿 itda-voice-server, 저장 공간 itda-voices, 비밀 키 `ITDA_TTS_KEY`
- 기획 문서 docs/prd 는 그때 기록이라 그대로 (이 문서로 변경 기록)

## 1. 되돌리기 장치 — "이름 스위치"

화면에 보이는 이름·로고·문구를 파일 하나(`apps/web/src/brand.ts`)에 모으고 두 벌을 모두 둔다.

```
brand.ts
├─ itda:  영문 ITDA, 한글 잇다, 문구 "소리가 없어도, 우리는 이어집니다", 로고 /brand/itda/..., 잇다 이야기
└─ dueum: 영문 DUEUM, 한글 (미정), 문구 (새), 로고 /brand/dueum/..., 새 이야기
서버 설정 한 줄: BRAND=itda 또는 BRAND=dueum (웹 빌드 때 적용)
```

- 바꾸기: BRAND=dueum + 배포(몇 분). 되돌리기: BRAND=itda + 배포(몇 분).
- ITDA 로고·그림은 지우지 않고 /brand/itda/ 에 보관.
- index.html(제목·링크 미리보기)·manifest(홈 화면 앱 이름)는 빌드 때 브랜드 값으로 채운다.

### 바꿀 화면 문구 (약 30곳, 12개 파일)
- index.html: title, apple-mobile-web-app-title, og:site_name, og:title, og:url, og:image
- public/manifest.webmanifest: name, short_name / 아이콘·favicon·apple-touch-icon·og-image·logo.png
- StartPage(로고·"잇다"), HomePage(로고·"장벽 없는 대화 ITDA"), ReceivePage(로고·"ITDA가 목소리로", "ITDA 통화 화면")
- CallPage 공유 문구("ITDA 잇다", "ITDA로 대화를 요청했어요")
- lib/help.ts 4곳, SpeakerGuidePage 3곳, SettingsPage "잇다 이야기", AboutPage(로고·이야기 전체), AdminPage 1곳
- QuickStartPage(quick-start 브랜치, 아직 반영 전)
- 서버 쪽 보이는 이름: 없음 (FastAPI title 은 사용자에게 안 보임)

## 2. 안전한 3단계

1. **구조만 바꾸기 (화면 변화 0)**: 30곳이 brand.ts 에서 읽게만, 기본값 ITDA. 전·후 화면 사진 비교로 똑같은지 확인, 시험 104개 통과 → 반영.
2. **DUEUM 자료 넣고 미리 보기**: 새 로고·아이콘·미리보기 그림 → 내 컴퓨터에서 DUEUM 화면 사진 → 승인. ITDA→DUEUM→ITDA 되돌리기 시험.
3. **실제 전환**: BRAND=dueum → 실제 폰 확인 → 문제 있으면 BRAND=itda 로 즉시 복귀.

## 3. 주소(도메인) — 가장 중요한 결정

폰의 로그인 정보는 주소마다 따로 저장된다 → 주소를 옮기면 기존 사용자는 처음 온 사람이 된다.

| 방법 | 장점 | 단점 |
|---|---|---|
| ① 주소 그대로 | 충돌 0 | 이름 DUEUM, 주소 itda |
| ② 새 주소 추가(dueum.gyeot.ai.kr), 옛 주소도 계속 | 새 홍보·QR은 새 주소, 기존 사용자·링크 그대로 | 두 주소 로그인 따로 |
| ③ 옛 주소를 새 주소로 강제 이동 | 주소 하나 | 기존 사용자 전원 로그아웃·기록 사라짐 (비추천) |

- 추천: ② + **QR에는 이름 없는 중립 주소**(예: talk.gyeot.ai.kr/q/기관). 이름을 또 바꾸거나 ITDA 로 돌아와도 QR 재인쇄 불필요.
- 방법: Caddy SITE_ADDRESS 에 주소 추가(쉼표), https 자동. 사용자는 호스팅케이알에 A 레코드 추가(158.247.240.106).
- 통화 링크 주소는 서버 WEB_BASE 하나 → 새 주소로 바꿀지 함께 결정.
- **관공서 QR 인쇄 전에 주소 확정.**

## 4. 앱 밖에서 생기는 일
- 홈 화면에 설치한 사람: 아이콘·이름이 "잇다"로 남을 수 있음(아이폰은 재설치해야 바뀜). 기능은 정상.
- 카카오톡 링크 미리보기: 바꾼 뒤 카카오 공유 디버거에서 초기화.
- 인쇄물(키링·굿즈·제안서·공문) 표기 따로 정리.
- 상표: 바꾸기 전 키프리스(KIPRIS)에서 "DUEUM"·한글 이름 확인 권장.

## 5. 사용자가 정할 것
1. 한글 이름 (예: 드음 / 듀음 / 두음)
2. 새 로고·아이콘 파일 (사용자가 디자인 → 필요한 파일 목록과 크기는 요청 시 전달)
3. 주소: ①/②/③, QR용 중립 주소 사용 여부
4. 새 대표 문구와 이야기 (잇다 = 잇는 다리처럼 DUEUM 의 뜻)
5. 전환 시점 (관공서 QR 인쇄보다 먼저 권장)

## 6. 추천 진행 순서
1. 이름 삭제 (12/13 기한, 71명 — 별개로 먼저)
2. 기관용 빠른 시작(quick-start) 반영 — 같은 파일을 건드리므로 먼저 끝내기
3. 이름 바꾸기 1단계 (구조만, 화면 변화 0)
4. 결정 사항 받은 뒤 2단계 시안 → 3단계 전환
5. 관공서 QR 인쇄

## 7. 결정 기록 (2026-12-02)
- 이름 확정: 두음 / DUEUM (뜻: 두 사람·두 소리·두 마음을 잇다, "둘이 함께"). 이유: "잇다"는 너무 많은 곳에서 써서 구분·상표·검색이 어려움.
- 대표 문구 추천: "두 마음을 잇다" (확정 전)
- 로고: 가로형(다리+마주한 두 사람)=배너용, 정사각형=앱 아이콘. 캐릭터는 그대로.
- 바꿀 것: 아이콘·로고·이름·도메인. 기존 주소(itda.gyeot.ai.kr)는 당분간 함께 유지 (방법 ②).
- GPU 영향 없음: GPU는 Vultr API 서버하고만 통신(TTS_ENDPOINTS + TTS_KEY), 화면 주소와 무관.
- 새 주소 추가 때 바꿀 서버 설정: SITE_ADDRESS(주소 추가), ALLOWED_ORIGIN(새 주소 추가), WEB_BASE(통화 링크 주소 — 새 주소로).
- 남은 결정: 새 도메인 이름, 최종 로고 파일(초록 유지 여부), 버튼 색(청록 유지/로고 파랑).

## 8. 바뀐 결정 (2026-12-03) — 두음 철회, 곁잇다
- 이름: **곁잇다 / GYEOT ITDA** (영문은 띄어 씀 — 붙이면 gyeo-tit-da 로 읽힘). 문장 속 이름은 한글 "곁잇다"(곁잇다로·곁잇다가).
- 주소: 지금 그대로 itda.gyeot.ai.kr (곁.잇다) — 새 주소·인증서 필요 없음, 기존 사용자 그대로.
- 두음 파일(public/brand/dueum) 삭제, 스위치 값 dueum → gyeot. 로고·아이콘은 사용자 원본(곁/잇다 아이콘, 곁/잇다 배너) 그대로 크기만 맞춤.
- 서버 전환(반영 때): infra/.env BRAND=gyeot, SITE_ADDRESS 에서 dueum 빼기, api .env ALLOWED_ORIGIN 에서 dueum 빼기, WEB_BASE 는 itda 그대로. 되돌리기 BRAND=itda.
- 호스팅케이알 dueum A 레코드는 서버에서 뺀 뒤 지워도 됨.
