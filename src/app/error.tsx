'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className='flex flex-col items-center justify-center py-24 gap-4'>
      <h2 className='text-xl font-bold'>문제가 발생했습니다</h2>
      <p className='text-muted-foreground text-sm'>{error.message}</p>
      <button onClick={reset} className='underline text-sm'>
        다시 시도
      </button>
    </div>
  );
}
