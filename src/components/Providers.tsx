'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { SessionProvider } from 'next-auth/react';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  // useState로 생성해야 각 사용자(요청)마다 독립적인 QueryClient 인스턴스를 갖습니다.
  // 모듈 최상단에 선언하면 모든 사용자가 하나의 캐시를 공유하게 되어
  // 사용자 A의 데이터가 사용자 B에게 보이는 심각한 버그가 발생합니다.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
          },
        },
      }),
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </SessionProvider>
  );
}
