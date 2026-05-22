// src/app/page.tsx
import { fetchGenres, fetchPopularMovies } from '@/lib/tmdb';
import GenreFilter from '@/components/GenreFilter';

export default async function HomePage() {
  const [movies, genres] = await Promise.all([
    fetchPopularMovies(),
    fetchGenres(),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">인기 영화</h1>
      <GenreFilter genres={genres} movies={movies} />
    </div>
  );
}
