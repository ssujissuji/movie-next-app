# 코드 리뷰: 로그인 후 화면이 바뀌지 않는 문제 분석

- 리뷰 날짜: 2026-05-22 (2차 리뷰)
- 리뷰어: Claude Code (code-quality-reviewer)
- 보고된 문제: 로그인은 성공하는데 화면이 바뀌지 않음 (로그인 상태가 클라이언트에 반영되지 않음)
- 비고: 1차 리뷰의 Critical #1(loginSchema 회원가입 스키마 혼입)은 이미 수정 완료 확인됨

---

## 강점 (Strengths)

1. **SessionProvider 설정이 올바르다.** `src/components/Providers.tsx:24`에서 `SessionProvider`가 루트 레이아웃 최상위에 감싸져 있고, `QueryClientProvider`와의 중첩 순서도 적절하다. `src/components/Header.tsx:7`에서 `useSession()`으로 세션 상태를 구독하는 구조가 정확하다.

2. **auth.config.ts 분리 설계가 적절하다.** Edge Runtime 미들웨어와 공유되는 설정을 `auth.config.ts`로 분리하고 Node.js 전용 모듈(`pg`, `bcryptjs`)을 격리한 아키텍처가 next-auth v5 beta 권장 패턴을 따르고 있다. (`src/lib/auth.config.ts`)

3. **DB + bcrypt 기반 인증이 적용되어 있다.** `src/lib/auth.ts:52-55`에서 `bcrypt.compare()`로 해시 비교를 수행하고, 파라미터화 쿼리(`$1`)로 SQL Injection을 방어한다.

4. **인메모리 Rate Limiting이 구현되어 있다.** 이메일 기준으로 실패 횟수를 추적하고 차단하는 로직이 동작한다. (`src/lib/rate-limit.ts`)

5. **정보 노출 최소화가 잘 되어 있다.** `src/components/LoginForm.tsx:40`에서 로그인 실패 시 `"이메일 또는 비밀번호가 틀렸습니다"`로 모호하게 처리하여 계정 존재 여부를 노출하지 않는다.

6. **Zod 스키마 분리와 타입 추론이 깔끔하다.** `src/schemas/login.schema.ts`에서 `trim()`과 `min(1)` 검증으로 공백 입력을 방지하고, `z.infer`로 타입을 추론하는 패턴이 정확하다. (1차 리뷰 이후 정상 복원 확인)

---

## 이슈

### Critical (반드시 수정)

1. **[해결됨] loginSchema 회원가입 스키마 혼입 문제** -- 1차 리뷰에서 지적, 현재 정상 복원 확인됨.

2. **[핵심 버그] router.push()가 세션 상태를 클라이언트에 반영하지 못한다 -- 현재 버그의 직접적 원인**
   - 파일: `src/components/LoginForm.tsx:36`
   - 문제: `signIn('credentials', { redirect: false })` 성공 후 `router.push('/')`를 사용한다. 주석으로 `window.location.assign('/')`이 작성되어 있지만 비활성화 상태다.
   - 이유: `router.push()`는 클라이언트 사이드 소프트 내비게이션이다. next-auth의 `signIn`이 성공하면 세션 쿠키가 서버에 설정되지만, `SessionProvider`의 내부 상태는 자동 갱신되지 않는다. `router.push`는 full page reload 없이 RSC payload만 가져오므로 `Header`의 `useSession()`이 여전히 이전(미인증) 상태를 반환한다. 이것이 **"로그인은 성공하는데 화면이 바뀌지 않는"** 직접적 원인이다.
   - 수정 방법: 아래 두 가지 중 하나를 선택한다.

   **방법 A (권장): `router.refresh()` 추가**
   ```typescript
   if (result?.ok) {
     router.refresh();
     router.push('/');
   }
   ```
   `router.refresh()`는 현재 라우트의 서버 컴포넌트를 다시 렌더링하고, `SessionProvider`가 내부적으로 `/api/auth/session`을 재호출하여 세션을 갱신하게 한다.

   **방법 B: full reload로 전환**
   ```typescript
   if (result?.ok) {
     window.location.assign('/');
   }
   ```
   기존 주석에 있던 방식이다. 확실하게 동작하지만 페이지 전체를 다시 로드하는 비용이 있다.

3. **[잠재적 버그] result?.ok 대신 !result?.error로 판단해야 한다**
   - 파일: `src/components/LoginForm.tsx:33`
   - 문제: `result?.ok`로 로그인 성공 여부를 판단하고 있다.
   - 이유: next-auth v5 beta에서 credential 인증 실패 시에도 HTTP 200 응답을 반환하므로 `result.ok`가 항상 `true`일 수 있다. 반환값은 `{ error: "CredentialsSignin", ok: true, status: 200 }` 형태가 된다. 이 경우 로그인 실패임에도 리다이렉트가 실행된다. (단, 현재는 Critical #1에 의해 `onSubmit` 자체가 호출되지 않으므로 이 코드 경로에 도달하지 못한다.)
   - 수정 방법: `result?.ok` 대신 `!result?.error`로 변경한다.

   ```typescript
   // Before
   if (result?.ok) {
     router.refresh();
     router.push('/');
   } else if (result?.error === 'RateLimitExceeded') {

   // After
   if (!result?.error) {
     router.refresh();
     router.push('/');
   } else if (result?.error === 'RateLimitExceeded') {
   ```

---

### Important (머지 전 수정 권장)

4. **[보안] 미들웨어에 next-auth 인증 체크가 연결되어 있지 않다**
   - 파일: `src/middleware.ts:7-18`
   - 문제: `auth.config.ts:9-14`에서 `authorized` 콜백으로 `/favorites` 보호 로직을 정의했지만, `middleware.ts`는 단순히 `NextResponse.next()`만 반환한다. `authorized` 콜백이 실제로 호출되지 않는다.
   - 이유: next-auth v5에서는 미들웨어에 `auth`를 연결해야 `authorized` 콜백이 실행된다. 현재 구조에서는 `/favorites` 페이지가 미인증 사용자에게도 접근 가능하다.
   - 수정 방법: Edge Runtime에서 `pg`나 `bcryptjs`를 사용할 수 없으므로, `auth.config.ts`만 import하는 패턴을 사용한다.

   ```typescript
   // src/middleware.ts
   import NextAuth from 'next-auth';
   import { authConfig } from '@/lib/auth.config';

   export default NextAuth(authConfig).auth;

   export const config = {
     matcher: ['/favorites/:path*'],
   };
   ```

5. **[안정성] result가 null/undefined일 때 TypeError 발생 가능**
   - 파일: `src/components/LoginForm.tsx:37`
   - 문제: `result?.ok`는 optional chaining으로 안전하지만, 바로 다음 줄 `result.error`는 optional chaining 없이 접근한다. `signIn`이 예외적으로 `undefined`를 반환하면 런타임 에러가 발생한다.
   - 수정 방법: `result?.error`로 변경한다.

   ```typescript
   } else if (result?.error === 'RateLimitExceeded') {
   ```

6. **[보안] 타이밍 공격으로 계정 존재 여부 유추 가능**
   - 파일: `src/lib/auth.ts:46-50`
   - 문제: 이메일이 DB에 없으면 `bcrypt.compare`를 수행하지 않고 즉시 `return null`한다(46-50행). 이메일이 있고 비밀번호가 틀리면 `bcrypt.compare` 후 `return null`(52-60행). 두 경로의 응답 시간이 다르다.
   - 이유: `bcrypt.compare`는 의도적으로 느린 연산(~100ms)이므로 시간 차이가 크다. 공격자가 반복 측정하면 유효한 이메일을 특정할 수 있다.
   - 수정 방법: 이메일 미존재 시에도 더미 해시에 대해 `bcrypt.compare`를 수행하여 응답 시간을 균일하게 만든다.

   ```typescript
   const DUMMY_HASH = '$2a$10$K4GHPdTnZpHJrKGFJdJyxe1U2B7lQz3q6vZ8mYxGZpNpB5m8FpXXi';

   if (!user) {
     await bcrypt.compare(password, DUMMY_HASH); // 타이밍 일정하게 유지
     recordFailedAttempt(email);
     logger.warn(`[auth] 로그인 실패 (없는 이메일):${email}`);
     return null;
   }
   ```

7. **[보안] Rate Limit 에러가 클라이언트에 정확히 전달되지 않을 수 있다**
   - 파일: `src/lib/auth.ts:36`, `src/components/LoginForm.tsx:37-38`
   - 문제: `authorize` 내부에서 `throw new Error('RateLimitExceeded')`를 하고, 클라이언트에서 `result.error === 'RateLimitExceeded'`로 분기한다. 그러나 next-auth v5는 보안상 에러 메시지를 일반화(`CredentialsSignin`)할 수 있어 원본 메시지가 전달되지 않을 수 있다.
   - 수정 방법: `CredentialsSignin`을 상속한 커스텀 에러 클래스를 사용한다.

   ```typescript
   // src/lib/auth.ts
   import { CredentialsSignin } from 'next-auth';

   class RateLimitError extends CredentialsSignin {
     code = 'rate_limit';
   }

   // authorize 내부
   if (!allowed) {
     throw new RateLimitError();
   }
   ```

   ```typescript
   // LoginForm.tsx
   if (result?.code === 'rate_limit') {
     setError('로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.');
   }
   ```

---

### Minor (개선 사항)

8. **[코드 품질] loginSchema에서 비밀번호 최소 길이 검증이 없다**
   - 파일: `src/schemas/login.schema.ts` (복원 후 기준)
   - 문제: 복원할 스키마에서 `password`가 `.min(1)` 으로만 검증된다.
   - 수정 방법: DB 비밀번호 정책과 일관되게 `.min(4, '비밀번호는 4자 이상이어야 합니다')` 추가를 고려한다.

---

## 버그 재현 흐름 및 수정 후 기대 동작

### 현재 (버그 있음)

```
1. 사용자가 올바른 이메일/비밀번호 입력 후 "로그인" 클릭
2. zodResolver(loginSchema)가 email, password 2필드 검증 -> 통과
3. signIn('credentials', { redirect: false }) 호출 -> 서버에서 세션 쿠키 설정 -> 성공
4. result?.ok가 true (또는 result.error가 undefined) -> 성공 분기 진입
5. router.push('/') 실행 (클라이언트 사이드 소프트 내비게이션)
6. SessionProvider의 내부 세션 캐시가 갱신되지 않음
7. Header의 useSession()이 이전(미인증) 상태를 유지
8. 결과: 홈 페이지로 이동하지만 헤더는 여전히 "로그인" 링크를 표시
```

### 수정 후 (기대 동작)

```
1. 사용자가 올바른 이메일/비밀번호 입력 후 "로그인" 클릭
2. zodResolver가 email, password 2필드만 검증 -> 통과
3. signIn('credentials', { redirect: false }) 성공
4. if (!result?.error) -> true
5. router.refresh() 실행 -> SessionProvider가 세션 재조회
6. router.push('/') 실행
7. Header의 useSession()이 새 세션을 반영
8. 결과: 홈 페이지로 이동하고 헤더에 사용자 이메일과 "로그아웃" 버튼 표시
```

---

## 수정 체크리스트 (우선순위 순)

- [x] `src/schemas/login.schema.ts` — 로그인 스키마 복원 (1차 리뷰 후 수정 완료)
- [ ] `src/components/LoginForm.tsx:36` — `router.push('/')` 앞에 `router.refresh()` 추가 (핵심 버그 수정)
- [ ] `src/components/LoginForm.tsx:33` — `result?.ok` -> `!result?.error` 변경
- [ ] `src/components/LoginForm.tsx:37` — `result.error` -> `result?.error` optional chaining 추가
- [ ] `src/middleware.ts` — next-auth 인증 미들웨어 연결
- [ ] `src/lib/auth.ts:46-50` — 이메일 미존재 시 더미 bcrypt.compare 추가 (타이밍 공격 방어)

---

## 권고 사항 (Recommendations)

### 단기 (즉시)

1. **`router.refresh()` 추가가 최우선이다.** 이것이 현재 버그의 직접적 원인이다. `LoginForm.tsx:36`의 `router.push('/')` 앞에 `router.refresh()`를 추가하면 즉시 해결된다.
2. **`result?.ok` -> `!result?.error` 변경.** next-auth v5에서 credential 실패 시에도 `ok: true`가 반환될 수 있으므로 안전한 판단 로직으로 변경한다.

### 중기

3. **미들웨어에 인증 체크를 연결**하여 `/favorites` 등 보호 라우트가 실제로 보호되도록 한다.
4. **Rate Limit 에러 전달을 `CredentialsSignin` 커스텀 에러로 전환**하여 클라이언트 분기가 확실히 동작하도록 한다.

### 장기

5. **Redis 기반 Rate Limiting 전환.** 인메모리 방식은 서버 재시작 시 초기화되고 다중 인스턴스 환경에서 동작하지 않는다.

---

## 최종 판정 (Assessment)

**머지 가능 여부:** 수정 후 가능

**판정 근거:** 1차 리뷰의 Critical #1(loginSchema 혼입)은 이미 수정 완료되었다. 현재 남은 핵심 버그는 `LoginForm.tsx:36`의 `router.push('/')`가 soft navigation만 수행하여 `SessionProvider`의 세션 상태가 갱신되지 않는 것이다. `router.refresh()`를 `router.push()` 앞에 추가하면 즉시 해결된다. 추가로 `result?.ok` 판단 로직 변경, `result.error` null 참조 방어, 미들웨어 인증 연동을 함께 수정하면 머지 가능하다.
