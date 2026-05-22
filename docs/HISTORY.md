# HISTORY.md

## 2026-05-22 — 코드 리뷰 이슈 수정 (Critical 1건, Important 4건, Minor 1건)

### LoginForm 로그인 성공 판단 버그 수정 (Critical)
- **변경 파일:** `src/components/LoginForm.tsx`
- **수정:** `result?.ok` → `!result?.error` 로 변경. Rate Limit 초과 시 `RateLimitExceeded` 에러 코드 분기 추가.

### 평문 비밀번호 콘솔 출력 제거 (Important)
- **변경 파일:** `src/lib/auth.ts`
- **수정:** DB 비밀번호, 사용자 입력 비밀번호, 비교 결과를 출력하던 `console.log` 3줄 삭제.

### 평문 비밀번호 비교 → bcryptjs 전환 (Important)
- **변경 파일:** `src/lib/auth.ts`
- **수정:** `user.password !== password` 평문 비교를 `bcrypt.compare(password, user.password)`로 교체. `bcryptjs` 패키지 설치.

### Rate Limit 에러 코드 분리 (Important)
- **변경 파일:** `src/lib/auth.ts`, `src/components/LoginForm.tsx`
- **수정:** Rate Limit 초과 시 `null` 반환 → `throw new Error('RateLimitExceeded')` 로 변경. 클라이언트에서 에러 코드 분기로 별도 메시지 표시.

### 빈 Server Action 파일 처리 (Important)
- **변경 파일:** `src/actions/auth.ts`
- **수정:** `'use server'`만 있던 빈 파일에 `signOut` 래퍼 Server Action 추가.

### `.env.example` 미사용 자격 증명 주석 삭제 (Minor)
- **변경 파일:** `.env.example`
- **수정:** `ADMIN_EMAIL`, `ADMIN_PASSWORD` 주석 처리 항목 삭제.

---

## 2026-05-21 — Minor 이슈 수정 (CODE_REVIEW.md #14~#24)

### #14 파일명 컨벤션 위반 수정
- **변경 파일:** `src/components/SearchForm.tsx` (신규), `src/components/searchForm.tsx` (re-export로 교체), `src/app/search/page.tsx`
- **수정:** 컴포넌트 파일명 PascalCase 규칙 적용. 기존 파일은 하위 호환 re-export 처리.

### #15 타입 ambient 선언 export 추가
- **변경 파일:** `src/types/types.d.ts`, `src/types/user.d.ts`
- **수정:** `interface` 앞에 `export` 키워드 추가. 파일명 rename은 import 경로 전파 리스크로 미수행.

### #16 MovieCard 이미지 priority 최적화
- **변경 파일:** `src/components/MovieCard.tsx`, `src/components/MovieList.tsx`
- **수정:** `priority` prop 추가(기본값 false). 상위 컴포넌트에서 index < 4 항목에만 priority={true} 전달.

### #17 WHAT 주석 제거
- **변경 파일:** `src/lib/tmdb.ts`, `src/store/favoriteStore.ts`, `src/app/layout.tsx`
- **수정:** 코드의 WHAT을 설명하는 학습용 주석 삭제. WHY 주석은 유지.

### #18 주석 처리된 미사용 코드 제거
- **변경 파일:** `src/app/page.tsx`
- **수정:** `// import MovieList` 미사용 주석 삭제.

### #19 + #24 isFavorite selector 전환 + Zustand State/Actions 분리
- **변경 파일:** `src/store/favoriteStore.ts`, `src/components/FavoriteButton.tsx`
- **수정:** `FavoriteState`/`FavoriteActions` 인터페이스 분리. `isFavorite` 스토어 메서드 제거. `FavoriteButton`에서 selector 패턴으로 교체.

### #20 FavoritesList 전체 스토어 구독 최적화
- **변경 파일:** `src/components/FavoritesList.tsx`
- **수정:** `useFavoriteStore((state) => state.favorites)` selector로 변경. 불필요한 리렌더링 방지.

### #21 LoginForm window.location.href WHY 주석 추가
- **변경 파일:** `src/components/LoginForm.tsx`
- **수정:** Important #9 수정 시 WHY 주석이 이미 추가되어 있어 추가 작업 불필요.

### #22 SearchForm 따옴표 스타일 통일
- **변경 파일:** `src/components/SearchForm.tsx`
- **수정:** 쌍따옴표 → 홑따옴표로 통일. #14 파일명 변경과 함께 처리.

### #23 Header 네비게이션 링크 추가
- **변경 파일:** `src/components/Header.tsx`
- **수정:** `/search`, `/favorites` 경로로의 네비게이션 링크 추가.

---

## 2026-05-21 — Important 이슈 수정 (CODE_REVIEW.md #6~#13)

### #6 AUTH_SECRET 환경변수 누락

- **변경 파일:** `.env.example`
- **수정:** Critical #3에서 이미 `TMDB_API_KEY`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` 항목이 추가된 상태로 수정 불필요 확인.

### #7 formData.get() 타입 단언

- **변경 파일:** `src/actions/auth.ts`
- **수정:** Critical #3에서 `login` 함수 삭제 시 해당 코드가 함께 제거되어 수정 불필요 확인.

### #8 error.tsx 부재

- **변경 파일:** `src/app/error.tsx` (신규 생성)
- **문제:** `loading.tsx`는 존재하나 `error.tsx`가 없어 API 오류 시 사용자에게 복구 UI 없이 빈 화면 표시.
- **수정:** `'use client'` 선언 후 에러 메시지와 "다시 시도" 버튼을 포함한 에러 바운더리 컴포넌트 생성.

### #9 LoginForm Zod/RHF 미적용

- **변경 파일:** `src/schemas/login.schema.ts` (신규 생성), `src/components/LoginForm.tsx`
- **문제:** 검색 폼은 Zod + RHF 패턴을 사용하나 로그인 폼은 HTML `required`만 사용. 공백 입력, 이메일 형식 검증 없음.
- **수정:**
  - `login.schema.ts` 신규 생성. `email`(trim + min + email 형식), `password`(trim + min) Zod 스키마.
  - `LoginForm.tsx` 에 `useForm` + `zodResolver(loginSchema)` 적용. `useState` 기반 수동 상태 관리 제거.

### #10 보호 라우트 서버사이드 인증 체크 부재

- **변경 파일:** `src/app/favorites/page.tsx`
- **문제:** 즐겨찾기 페이지가 서버사이드 인증 체크 없이 미인증 사용자도 접근 가능.
- **수정:** `auth()` 함수로 세션 확인 후 미인증 시 `/login`으로 redirect 추가.

### #11 API 키 URL 쿼리 파라미터 노출

- **변경 파일:** `src/lib/tmdb.ts`, `.env.example`
- **문제:** `api_key=${API_KEY}`가 URL 파라미터로 전달되어 서버 로그, 에러 트래커에 API 키가 기록될 수 있음.
- **수정:**
  - URL에서 `api_key` 파라미터 제거.
  - `Authorization: Bearer ${process.env.TMDB_ACCESS_TOKEN}` 헤더 방식으로 전환.
  - `.env.example`에 `TMDB_ACCESS_TOKEN` 항목 추가.
  - **수동 조치 필요:** `.env.local`에서 `TMDB_API_KEY` → `TMDB_ACCESS_TOKEN` 으로 교체 (TMDB 대시보드에서 "API Read Access Token" 복사).

### #12 Skeleton 컴포넌트 인라인 style 사용

- **변경 파일:** `src/app/globals.css`, `src/components/ui/skeleton.tsx`
- **문제:** `style={{ background: "...", animation: "..." }}` 인라인 스타일 사용. 프로젝트 컨벤션 위반.
- **수정:** `globals.css`에 `.skeleton-shimmer` 클래스 정의. `skeleton.tsx`에서 인라인 스타일 제거 후 클래스 적용.

### #13 SessionProvider Providers 외부 분리

- **변경 파일:** `src/components/Providers.tsx`, `src/app/layout.tsx`
- **문제:** `SessionProvider`가 `Providers` 바깥에 위치하여 프로바이더 관리가 분산됨.
- **수정:** `Providers.tsx`에 `SessionProvider` 통합. `layout.tsx`에서 `SessionProvider` 래핑 제거.

---

## 2026-05-21 — Critical 이슈 수정 (CODE_REVIEW.md #1~#5)

### #1 Zustand persist 하이드레이션 불일치 수정

- **변경 파일:** `src/components/FavoriteButton.tsx`, `src/components/FavoritesList.tsx`
- **문제:** `persist` 미들웨어로 localStorage 복원값이 서버 렌더링값과 달라 React 19 하이드레이션 에러 발생
- **수정:** `mounted` 상태 패턴 적용. `useEffect`로 마운트 후에만 localStorage 값 참조.

### #2 generateMetadata 500 에러 수정

- **변경 파일:** `src/app/movies/[id]/page.tsx`
- **문제:** 존재하지 않는 영화 ID 접근 시 `fetchMovie` throw → 500 에러 표시
- **수정:** `generateMetadata`를 `try/catch`로 감싸 폴백 메타데이터 반환. `MovieDetailPage`는 `.catch(() => notFound())`로 404 처리.

### #3 인증 이중 구현 + 하드코딩 자격 증명 제거

- **변경 파일:** `src/actions/auth.ts`, `src/lib/auth.ts`, `.env.example`
- **문제:** next-auth와 쿠키 기반 커스텀 인증이 공존. 하드코딩된 평문 비밀번호(`'1234'`) 잔존.
- **수정:**
  - `actions/auth.ts`에서 사용하지 않는 `FAKE_USER`, `login`, `logout` 함수 및 학습용 주석 전체 삭제. next-auth 기반으로 단일화.
  - `lib/auth.ts`의 하드코딩 자격 증명을 `process.env.ADMIN_EMAIL`, `process.env.ADMIN_PASSWORD`로 교체.
  - `.env.example`에 `TMDB_API_KEY`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` 항목 추가.

### #4 타이밍 공격(Timing Attack) 방어 추가

- **변경 파일:** `src/lib/timing-safe-compare.ts` (신규), `src/lib/auth.ts`
- **문제:** JavaScript `===` 연산자의 단축 평가로 응답 시간 차이가 생겨 비밀번호를 한 글자씩 추론 가능.
- **수정:**
  - `timing-safe-compare.ts` 신규 생성. Node.js `crypto.timingSafeEqual`을 래핑하여 항상 동일한 시간이 소요되는 비교 함수 구현.
  - `authorize` 함수에서 이메일/비밀번호 비교를 각각 변수에 먼저 담아 항상 모두 실행 후 판단. `&&` 단축 평가 제거.

### #5 무차별 대입 공격(Brute Force) 방어 추가

- **변경 파일:** `src/lib/rate-limit.ts` (신규), `src/middleware.ts` (신규), `src/lib/auth.ts`
- **문제:** 로그인 엔드포인트에 요청 횟수 제한이 없어 초당 수천 건 시도 가능.
- **수정:**
  - `rate-limit.ts` 신규 생성. 인메모리 Map 기반 Rate Limiter. 15분 윈도우 내 5회 실패 시 차단.
  - `middleware.ts` 신규 생성. 현재는 뼈대만 작성. 프로덕션 전환 시 Upstash Redis 연결 예정.
  - `authorize` 함수에서 인증 전 Rate Limit 체크, 실패 시 카운터 증가, 성공 시 초기화.
