# 산타요 (SANTAYO)

블랙야크 100대 명산 · 100명산+ 도전자를 위한 전국 권역별 산악회 합차(카풀) PWA.

- 라이브: https://jaymun82.github.io/Santayo/
- 호스팅: GitHub Pages (`main` 브랜치 루트)
- 공용 DB: Firebase Realtime Database — 프로젝트 `santayo-carpool` (Spark 무료 요금제), 위치 Singapore (asia-southeast1), 루트 `santayo_v1`
  - `users` 회원 / `rides` 등록 차량 / `requests` 동승 신청 / `settlements` 정산 내역 / `rooms` 산악회 룸
  - **복구용 이메일(선택)**: `users/<userId>/recoveryEmailHash` — 가입 시 또는 [내 계정 관리]에서 등록·변경·해제한다. 이메일을 `trim().toLowerCase()`로 정규화한 뒤 계정 비밀번호와 같은 `h2$pbkdf2-sha256$210000$<salt>$<hash>` 형식으로만 저장하며 평문 이메일은 DB·코드 어디에도 남기지 않는다. 로그인 화면 [🔑 비밀번호를 잊으셨나요?]에서 닉네임+복구용 이메일로 본인 확인 후 운영자에게 임시 비밀번호 초기화를 요청한다(자동 메일 발송 없음).
  - **운영자 비밀번호 초기화**: [👑 관리자] 탭의 회원별 [🔑 비번 초기화] — 영문+숫자 8자 임시 비밀번호를 만들어 `h2$` 해시로만 저장하고 화면에 한 번만 보여 준다.
  - **산악회별 룸**: 모든 차량·요청·정산·내 일정은 현재 선택한 룸 기준으로만 보인다.
    - `rooms/<roomId>`: `{ id, code(공유용 6자리), name(1~40자), ownerId(방장), hasPassword, passwordHash?(비밀번호 룸일 때만 h2$ 해시), createdAt }`
    - `users/<userId>/roomIds`: `{ "<roomId>": true }` — 여러 산악회 룸에 동시에 참여할 수 있다.
    - `rides/<rideId>/roomId`·`requests`·`settlements`의 `roomId`로 소속 룸을 구분한다.
    - 누구나 새 룸을 만들 수 있고, 만들 때 입장 비밀번호를 비워 두면 공개 룸(1클릭 입장), 입력하면 비밀번호 룸(비밀번호 대조 후 입장)이 된다. 초대 링크는 `https://jaymun82.github.io/Santayo/?room=<초대코드>` 형식이며 비밀번호는 링크에 넣지 않는다.
    - `rooms/<roomId>/color`(선택): 룸 포인트 컬러 키(`forest`·`ocean`·`amber`·`coral`·`purple`·`slate`). 없으면 기본 `forest`(포레스트 그린)로 표시한다. 새 룸 만들기·방장 관리에서 고를 수 있고, 상단 룸 칩·탐색 피드 배너·룸 카드에 반영된다.
    - **룸 나가기**: 룸 모달의 현재 룸 카드·내 룸 목록에서 나갈 수 있다. ① 내가 운전자인 완료·취소되지 않은 예정 차량이나 ② 내가 걸린 미완료 정산(`PENDING`·`REPORTED`)이 있으면 안내 후 차단된다. 방장은 다른 멤버가 있으면 방장을 위임한 뒤 나가고, 혼자 남았으면 확인 후 빈 룸을 삭제한다(남은 일정·정산이 있으면 삭제 불가). 개인 계정은 유지되고 `roomIds` 키만 제거된다.
  - 보안 규칙: `database.rules.json` — Firebase Authentication **익명 로그인** 세션(`auth != null`)이 있는 앱 화면에서만 `santayo_v1`을 읽고 쓸 수 있다. 인증 없는 외부 REST 요청은 401로 차단된다. `users/*/passwordHash`는 `h1$`(구형) 또는 `h2$`(PBKDF2-SHA256) 형식만, `users/*/recoveryEmailHash`는 존재할 때 `h2$` 형식만, `users/*/name`·`rooms/*/name`은 1~40자만 허용한다. `rooms/*/passwordHash`는 존재할 때 `h2$` 형식만 허용한다.
- 비밀번호: 원문은 저장하지 않는다. 신규·변경 비밀번호(계정 비밀번호, 비밀번호 룸 입장 비밀번호 모두)는 Web Crypto **PBKDF2-SHA256(210,000회 + 랜덤 16바이트 salt)** 해시 `h2$...`로 저장하고, 기존 `h1$...` 계정도 로그인에 성공하면 그 자리에서 `h2$...`로 자동 업그레이드된다.
- 기기별 저장: `localStorage`의 `santayo_session_v2`(로그인한 회원 ID + 현재 선택한 룸 ID + 운영자 인증 여부)만 남긴다.

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 본체 (단일 파일 HTML, Firebase Web SDK compat CDN 사용) |
| `santayo_app.html` | 예전 주소 호환용 → `index.html`로 이동 |
| `database.rules.json` | Firebase Realtime Database 보안 규칙 (콘솔 규칙과 동일하게 유지) |
| `manifest.json`, `sw.js` | PWA 설치·오프라인 캐시 (`santayo-pwa-v16`) |
| `icon-192.png`, `icon-512.png`, `icon.svg` | 앱 아이콘 |

## 운영자 인증

`[내 계정]` → `👑 운영자 인증` → PIN 입력. 서버 없이 브라우저에서 PIN의 SHA-256 해시를 비교하고,
인증 결과는 그 기기의 `localStorage`에 남긴다. 코드 안에는 평문 PIN이 아니라 해시(`ADMIN_PIN_HASH`)만 있다.

## 수정 방법

1. `index.html` 수정 → `main` 브랜치에 커밋·푸시
2. GitHub Pages가 자동 배포 (1분 내)
3. `sw.js`의 `CACHE_NAME`을 올려야 기존 설치 사용자에게 새 버전이 즉시 반영된다.
