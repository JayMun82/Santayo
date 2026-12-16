# 산타요 (SANTAYO)

블랙야크 100대 명산 · 100명산+ 도전자를 위한 전국 권역별 산악회 합차(카풀) PWA.

- 라이브: https://jaymun82.github.io/Santayo/
- 호스팅: GitHub Pages (`main` 브랜치 루트)
- 공용 DB: Firebase Realtime Database — 프로젝트 `santayo-carpool` (Spark 무료 요금제), 위치 Singapore (asia-southeast1), 루트 `santayo_v1`
  - `users` 회원 / `rides` 등록 차량 / `requests` 동승 신청 / `settlements` 정산 내역
  - 보안 규칙: `.read: true`, `.write: true` (로그인 전 둘러보기 포함 모든 사용자가 읽고 쓰는 공용 DB)
- 기기별 저장: `localStorage`의 `santayo_session_v2`(로그인한 회원 ID + 운영자 인증 여부)만 남긴다.

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 본체 (단일 파일 HTML, Firebase Web SDK compat CDN 사용) |
| `santayo_app.html` | 예전 주소 호환용 → `index.html`로 이동 |
| `manifest.json`, `sw.js` | PWA 설치·오프라인 캐시 (`santayo-pwa-v10`) |
| `icon-192.png`, `icon-512.png`, `icon.svg` | 앱 아이콘 |

## 운영자 인증

`[내 계정]` → `👑 운영자 인증` → PIN 입력. 서버 없이 브라우저에서 PIN의 SHA-256 해시를 비교하고,
인증 결과는 그 기기의 `localStorage`에 남긴다. 코드 안에는 평문 PIN이 아니라 해시(`ADMIN_PIN_HASH`)만 있다.

## 수정 방법

1. `index.html` 수정 → `main` 브랜치에 커밋·푸시
2. GitHub Pages가 자동 배포 (1분 내)
3. `sw.js`의 `CACHE_NAME`을 올려야 기존 설치 사용자에게 새 버전이 즉시 반영된다.
