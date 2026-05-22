import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from '@/lib/auth.config';
import bcrypt from 'bcryptjs';

import {
  checkLoginRateLimit,
  recordFailedAttempt,
  resetLoginRateLimit,
} from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import pool from '@/lib/db';
import { loginSchema } from '@/schemas/login.schema';

interface DbUser {
  id: string;
  email: string;
  name: string;
  password_hash: string;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const { allowed } = checkLoginRateLimit(email);
        if (!allowed) {
          logger.warn(`[auth] 로그인 차단됨 (Rate Limit 초과):${email}`);
          // WHY: null 반환 대신 에러 코드를 throw해야 클라이언트에서 Rate Limit과 자격 증명 오류를 구분할 수 있음
          throw new Error('RateLimitExceeded');
        }

        // $1은 플레이스홀더 — SQL Injection 방지
        const { rows } = await pool.query<DbUser>(
          'SELECT id, email, name, password_hash FROM users WHERE email = $1',
          [email],
        );
        const user = rows[0];

        if (!user) {
          recordFailedAttempt(email);
          logger.warn(`[auth] 로그인 실패 (없는 이메일):${email}`);
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          password,
          user.password_hash,
        );

        if (!isPasswordValid) {
          recordFailedAttempt(email);
          logger.warn(`[auth] 로그인 실패:${email}`);
          return null;
        }

        resetLoginRateLimit(email);
        logger.log(`[auth] 로그인 성공:${email}`);

        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
});
