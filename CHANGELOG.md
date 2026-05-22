# CHANGELOG

## [Unreleased]

### Security
- 타이밍 공격(Timing Attack) 방어: `crypto.timingSafeEqual` 기반 상수 시간 비교 함수 추가 (`src/lib/timing-safe-compare.ts`)
- 무차별 대입 공격(Brute Force) 방어: 인메모리 Rate Limiter 추가 — 15분 윈도우 내 5회 실패 시 차단 (`src/lib/rate-limit.ts`)
- 인증 시스템 단일화: 미사용 커스텀 쿠키 인증 코드 제거, next-auth 기반으로 통일
- 하드코딩된 자격 증명 제거: `ADMIN_EMAIL`, `ADMIN_PASSWORD` 환경변수로 분리
- 평문 비밀번호 비교 → `bcryptjs` 해시 비교로 전환 (`src/lib/auth.ts`)
- 평문 비밀번호 콘솔 출력(DEBUG 로그) 제거 (`src/lib/auth.ts`)
- Rate Limit 초과 시 에러 메시지 구분: 잘못된 자격 증명과 별도 안내 (`src/lib/auth.ts`, `src/components/LoginForm.tsx`)
- `.env.example` 미사용 자격 증명 주석 삭제

### Fixed
- 로그인 성공 판단 버그 수정: `result?.ok` → `!result?.error` (`src/components/LoginForm.tsx`)
- `loginSchema` 비밀번호 최소 8자 길이 검증 추가 (`src/schemas/login.schema.ts`)
- 빈 Server Action 파일에 `signOut` 래퍼 함수 추가 (`src/actions/auth.ts`)
- Zustand persist 하이드레이션 불일치 수정: `mounted` 패턴 적용 (`FavoriteButton.tsx`, `FavoritesList.tsx`)
- 존재하지 않는 영화 ID 접근 시 500 에러 → 404로 수정 (`movies/[id]/page.tsx`)
- `generateMetadata` 실패 시 폴백 메타데이터 반환 (`movies/[id]/page.tsx`)
- 로그인 폼 유효성 검증 강화: Zod + React Hook Form 적용, 공백/이메일 형식 검증 추가 (`LoginForm.tsx`)
- 즐겨찾기 페이지 서버사이드 인증 체크 추가, 미인증 시 로그인 페이지로 redirect (`favorites/page.tsx`)
- 에러 바운더리 추가: API 오류 시 복구 UI 제공 (`src/app/error.tsx`)
- SessionProvider를 Providers.tsx로 통합 (`layout.tsx`, `Providers.tsx`)

### Security
- TMDB API 키 전달 방식을 URL 파라미터 → Authorization 헤더(Bearer)로 변경 (`tmdb.ts`)

### Style
- Skeleton 컴포넌트 인라인 style 제거, CSS 클래스(`.skeleton-shimmer`)로 교체 (`skeleton.tsx`, `globals.css`)

### Performance
- Zustand selector 최적화: `FavoritesList`, `FavoriteButton`에서 전체 스토어 구독 → 파생값 selector로 교체
- 이미지 priority 최적화: 모든 MovieCard에서 상위 4개만 priority 적용

### Refactor
- Zustand 스토어 타입 분리: `FavoriteState` / `FavoriteActions` 인터페이스 분리, `isFavorite` 메서드 제거
- 파일명 컨벤션 적용: `searchForm.tsx` → `SearchForm.tsx`
- 타입 파일 명시적 export 추가: `types.d.ts`, `user.d.ts`의 interface에 export 추가
- WHAT 주석 제거: `tmdb.ts`, `favoriteStore.ts`, `layout.tsx`
- Header 네비게이션 링크 추가: 검색, 즐겨찾기 이동 경로 제공
