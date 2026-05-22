// src/app/movies/[id]/loading.tsx
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex gap-8">
      {/* 포스터 */}
      <Skeleton className="w-64 aspect-2/3 rounded-xl shrink-0" />

      {/* 정보 영역 */}
      <div className="flex-1 space-y-5 pt-1">
        {/* 제목 */}
        <Skeleton className="h-9 w-2/3" />

        {/* 개봉연도 · 상영시간 */}
        <Skeleton className="h-4 w-1/4" />

        {/* 평점 바 */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* 장르 태그 */}
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>

        {/* 구분선 */}
        <Skeleton className="h-px w-full opacity-50" />

        {/* 줄거리 */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  );
}
