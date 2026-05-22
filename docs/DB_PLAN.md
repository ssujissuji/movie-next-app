# 사용자 정보 영속화 - PostgreSQL 도입 계획

## Context

현재 앱은 완전히 stateless 구조다:
- 사용자 인증: 환경 변수에 하드코딩된 단일 관리자 계정 (ADMIN_EMAIL, ADMIN_PASSWORD)
- 즐겨찾기: 브라우저 localStorage에만 저장 (탭/기기 변경 시 데이터 유실)
- DB: 없음 / ORM: 없음

**목표:** PostgreSQL로 사용자 정보(계정, 즐겨찾기)를 서버에 영속화하여 멀티유저 지원 및 크로스 디바이스 동기화를 구현한다.

---

## 기술 스택 선택

| 항목 | 선택 | 이유 |
|------|------|------|
| DB 드라이버 | **pg (node-postgres)** | ORM 없이 로컬 PostgreSQL에 직접 연결, 의존성 최소화 |
| 비밀번호 해싱 | **bcryptjs** | 순수 JS 구현, edge runtime 호환 |
| DB | **PostgreSQL** (로컬 설치) | 사용자 환경에 이미 설치됨 |

---

## 구현 범위

### Phase 1: 환경 구성
- `pg`, `@types/pg`, `bcryptjs`, `@types/bcryptjs` 설치
- DATABASE_URL 환경변수 추가 (`.env.example` 업데이트)
- `src/lib/db.ts`: pg Pool 싱글톤 생성

### Phase 2: 테이블 설계 (SQL)

```sql
CREATE TABLE users (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  password    TEXT NOT NULL,  -- bcrypt hash
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE favorites (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id     INTEGER NOT NULL,
  title        TEXT NOT NULL,
  poster_path  TEXT,
  release_date TEXT,
  vote_average FLOAT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, movie_id)  -- 중복 즐겨찾기 방지
);
```

- `scripts/migrate.sql`: 위 DDL을 파일로 관리, `psql`로 실행

### Phase 3: DB 클라이언트 설정
- `src/lib/db.ts`: pg Pool 싱글톤 (개발환경 핫리로드 이슈 방지)

```ts
import { Pool } from 'pg';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export default pool;
```

### Phase 4: NextAuth 인증을 DB 기반으로 전환
- `src/lib/auth.ts` 수정:
  - Credentials provider에서 환경변수 비교 → `pool.query('SELECT * FROM users WHERE email=$1', [email])` 로 변경
  - bcryptjs로 비밀번호 해시 검증
  - session/jwt callback에서 user.id를 토큰에 포함
- 기존 `rate-limit.ts`, `timing-safe-compare.ts` 유지 (보안 로직 재사용)

### Phase 5: 즐겨찾기 API 라우트 구현
DB 기반 CRUD API 추가:
- `GET /api/favorites` → 현재 유저의 즐겨찾기 목록 조회
- `POST /api/favorites` → 즐겨찾기 추가
- `DELETE /api/favorites/[movieId]` → 즐겨찾기 삭제

### Phase 6: 즐겨찾기 상태 관리 마이그레이션
- `src/store/favoriteStore.ts`: localStorage persist 제거 → API 호출 기반으로 변경
- TanStack Query 활용: `useQuery` (목록 조회), `useMutation` (추가/삭제)
- 로그인 필수로 단순화 (비로그인 시 localStorage 분기 처리는 이번 범위 외)

### Phase 7: 회원가입 기능 추가 (선택)
현재 단일 관리자 계정 → 일반 회원가입 허용
- `POST /api/auth/register` Server Action
- 회원가입 폼 (`src/app/register/page.tsx`)
- 이메일 중복 체크, bcrypt 해싱 후 DB 저장

---

## 수정 대상 파일

| 파일 | 변경 내용 |
|------|-----------|
| `package.json` | pg, @types/pg, bcryptjs, @types/bcryptjs 추가 |
| `scripts/migrate.sql` | 신규 생성 — DDL (users, favorites 테이블) |
| `src/lib/db.ts` | 신규 생성 — pg Pool 싱글톤 |
| `src/lib/auth.ts` | DB 조회 기반 인증으로 변경 |
| `src/store/favoriteStore.ts` | localStorage → API 기반으로 변경 |
| `src/app/api/favorites/route.ts` | 신규 생성 — GET/POST |
| `src/app/api/favorites/[movieId]/route.ts` | 신규 생성 — DELETE |
| `src/actions/favorites.ts` | 신규 생성 — Server Actions |
| `.env.example` | DATABASE_URL 추가 |
| `src/types/user.d.ts` | User 타입 DB 필드 반영 |
| `docs/WORK.md` | 진행 예정 항목 추가 |

---

## 주요 결정 사항

- **ORM 미사용**: pg 드라이버로 직접 SQL 작성. 의존성 최소화, 로컬 PostgreSQL 환경에 최적.
- **마이그레이션**: `scripts/migrate.sql` 파일을 psql로 수동 실행.
- **즐겨찾기 Movie 데이터**: movie_id만 저장하면 TMDB API 재요청 필요 → title, poster_path 등 표시용 필드도 함께 저장하여 API 호출 최소화.
- **회원가입 (Phase 7)**: Phase 1–6 완료 후 별도 승인 받아 진행.

---

## 검증 방법

1. `psql -f scripts/migrate.sql` 실행 → 테이블 생성 확인
2. `psql` 에서 `\dt` 로 users, favorites 테이블 확인
3. 브라우저에서 로그인 → DB users 테이블 조회 확인
4. 즐겨찾기 추가 → DB favorites 테이블에 레코드 생성 확인
5. 다른 브라우저 탭에서 동일 계정 로그인 → 즐겨찾기 동기화 확인
6. 로그아웃 후 재로그인 → 즐겨찾기 데이터 유지 확인
