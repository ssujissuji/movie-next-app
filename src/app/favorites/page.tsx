// src/app/favorites/page.tsx

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import FavoritesList from '@/components/FavoritesList';

export default async function FavoritesPage() {
  const session = await auth();
  if (!session) redirect('/login');

  return (
    <div className='space-y-6'>
      <h1 className='text-2xl font-bold'>즐겨찾기</h1>
      <FavoritesList />
    </div>
  );
}
