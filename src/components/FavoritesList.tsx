// src/components/FavoritesList.tsx
'use client';

import { useEffect, useState } from 'react';
import { useFavoriteStore } from '@/store/favoriteStore';
import MovieList from './MovieList';

export default function FavoritesList() {
  const [mounted, setMounted] = useState(false);
  const favorites = useFavoriteStore((state) => state.favorites);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (favorites.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-12">
        즐겨찾기한 영화가 없습니다.
      </p>
    );
  }

  return <MovieList movies={favorites} />;
}
