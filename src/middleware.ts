import { NextRequest, NextResponse } from 'next/server';

// WHY: 현재는 인메모리 Rate Limiting을 authorize 함수 내부에서 처리한다.
// 프로덕션 전환 시 아래 주석을 해제하고 @upstash/ratelimit + @upstash/redis를 설치한다.
// import { loginRateLimit } from '@/lib/rate-limit';

export async function middleware(request: NextRequest) {
  // TODO: 프로덕션 전환 시 Upstash Redis 기반 Rate Limiting 적용
  // if (request.method === 'POST' && request.nextUrl.pathname.startsWith('/api/auth')) {
  //   const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
  //   const { success } = await loginRateLimit.limit(ip);
  //   if (!success) {
  //     return NextResponse.json({ error: '너무 많은 요청입니다.' }, { status: 429 });
  //   }
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/auth/:path*'],
};
