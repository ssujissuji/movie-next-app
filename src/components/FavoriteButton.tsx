// src/components/FavoriteButton.tsx
'use client';

import { useEffect, useState } from 'react';
import { useFavoriteStore } from '@/store/favoriteStore';
import { Button } from '@/components/ui/button';

interface FavoriteButtonProps {
  movie: Movie;
}

export default function FavoriteButton({ movie }: FavoriteButtonProps) {
  const { addFavorite, removeFavorite } = useFavoriteStore();
  const isFav = useFavoriteStore((state) => state.favorites.some((m) => m.id === movie.id));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const favorited = mounted && isFav;

  function handleClick() {
    if (favorited) {
      removeFavorite(movie.id);
    } else {
      addFavorite(movie);
    }
  }

  return (
    <Button onClick={handleClick} variant={favorited ? 'default' : 'outline'}>
      {favorited ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기 추가'}
    </Button>
  );
}
