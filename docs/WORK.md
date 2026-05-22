# WORK.md

## 진행 예정

(없음)

---

## 결정 사항

### 2026-05-21 — Rate Limiting 1단계 인메모리 방식 채택

- **결정:** Upstash Redis 대신 인메모리 Map 기반 Rate Limiter 우선 적용
- **이유:** 외부 인프라(Redis) 없이 즉시 적용 가능. 단일 인스턴스 개발/스테이징 환경에서 충분.
- **다음 단계:** 프로덕션 수평 확장 전 `@upstash/ratelimit` + Redis로 전환 필요.

### 2026-05-21 — 타이밍 공격 방어: timingSafeEqual 유틸 분리

- **결정:** Node.js `crypto.timingSafeEqual`을 래핑한 `timingSafeCompare` 유틸 함수를 `src/lib/timing-safe-compare.ts`로 분리
- **이유:** `auth.ts`에서 직접 사용하면 로직이 섞임. 재사용 가능한 유틸로 분리.

### 2026-05-21 — 타입 파일 rename 미수행

- **결정:** `src/types/types.d.ts`, `src/types/user.d.ts` 파일명을 `movie.types.ts`, `user.types.ts`로 rename하지 않고 `export` 키워드 추가만 수행
- **이유:** 파일명 변경 시 프로젝트 전체 import 경로를 일괄 수정해야 하며, `.d.ts` 파일은 ambient 선언으로 import 없이 참조하는 곳이 있을 수 있어 전파 범위 파악이 어렵다. 리스크 대비 효과가 낮아 export 추가만으로 명시적 타입 선언 목적을 충족.

### 2026-05-21 — searchForm.tsx re-export 처리

- **결정:** 기존 `searchForm.tsx`를 삭제하지 않고 `export { default } from './SearchForm';` 한 줄짜리 re-export 파일로 교체
- **이유:** 파일 삭제가 불가한 환경과 기존 경로로 import하는 코드의 하위 호환성을 동시에 보장. 실제 구현은 `SearchForm.tsx`에 집중.
