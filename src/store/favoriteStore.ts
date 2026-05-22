// src/store/favoriteStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FavoriteState {
  favorites: Movie[];
}

interface FavoriteActions {
  addFavorite: (movie: Movie) => void;
  removeFavorite: (movieId: number) => void;
}

export const useFavoriteStore = create<FavoriteState & FavoriteActions>()(
  persist(
    (set) => ({
      favorites: [],

      addFavorite: (movie) =>
        set((state) => ({ favorites: [...state.favorites, movie] })),

      removeFavorite: (movieId) =>
        set((state) => ({
          favorites: state.favorites.filter((m) => m.id !== movieId),
        })),
    }),
    { name: 'favorite-movies' },
  ),
);
