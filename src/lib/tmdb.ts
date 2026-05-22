// src/lib/tmdb.ts

const BASE_URL = 'https://api.themoviedb.org/3';

const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

async function tmdbFetch<T>(endpoint: string, params = ''): Promise<T> {
  const res = await fetch(
    `${BASE_URL}${endpoint}?language=ko-KR${params}`,
    {
      headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` },
      next: { revalidate: 3600 },
    },
  );
  if (!res.ok) throw new Error(`TMDB 요청 실패:${endpoint}`);
  const data = await res.json();

  return data;
}

export async function fetchPopularMovies() {
  const data = await tmdbFetch<{ results: Movie[] }>('/movie/popular');
  return data.results;
}

export async function fetchMovie(id: string) {
  return tmdbFetch<MovieDetail>(`/movie/${id}`);
}

export async function searchMovies(query: string) {
  const data = await tmdbFetch<{ results: Movie[] }>(
    '/search/movie',
    `&query=${encodeURIComponent(query)}`,
  );
  return data.results;
}

export async function fetchGenres() {
  const data = await tmdbFetch<{ genres: Genre[] }>('/genre/movie/list');
  return data.genres;
}

export function getPosterUrl(posterPath: string | null, size = 'w500') {
  if (!posterPath) return '/no-image.png';
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}
