import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_BASE_URL } from '../config';
import { Movie } from '../navigation/types';

const headers = {
  Authorization: `Bearer ${TMDB_API_KEY}`,
  Accept: 'application/json',
};

// Helper to transform API movie object to our Movie type
const transformMovie = (item: any): Movie => {
  let certification = '';
  if (item.release_dates && item.release_dates.results) {
    const usRelease = item.release_dates.results.find(
      (r: any) => r.iso_3166_1 === 'US'
    );
    if (usRelease) {
      // Find the first non-empty certification
      const cert = usRelease.release_dates.find((d: any) => d.certification);
      if (cert) {
        certification = cert.certification;
      }
    }
  }

  return {
    id: item.id.toString(),
    title: item.title,
    posterPath: item.poster_path
      ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
      : '',
    releaseDate: item.release_date || '',
    overview: item.overview || '',
    popularity: item.popularity,
    voteAverage: item.vote_average,
    runtime: item.runtime,
    genres: item.genres,
    status: item.status,
    original_language: item.original_language,
    tagline: item.tagline,
    certification,
  };
};

const fetchFromTMDB = async (
  endpoint: string,
  params: Record<string, string> = {}
) => {
  const queryParams = new URLSearchParams(params).toString();

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${queryParams}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB API Error: ${response.status}`);
  }

  return response.json();
};

export const getNowPlayingMovies = async (page = 1): Promise<Movie[]> => {
  const data = await fetchFromTMDB('/movie/now_playing', {
    page: page.toString(),
  });
  return data.results.map(transformMovie);
};

export const getUpcomingMovies = async (page = 1): Promise<Movie[]> => {
  const data = await fetchFromTMDB('/movie/upcoming', {
    page: page.toString(),
  });
  return data.results.map(transformMovie);
};

export const getPopularMovies = async (page = 1): Promise<Movie[]> => {
  const data = await fetchFromTMDB('/movie/popular', { page: page.toString() });
  return data.results.map(transformMovie);
};

export const getMovieDetails = async (id: string): Promise<Movie> => {
  const data = await fetchFromTMDB(`/movie/${id}`, {
    append_to_response: 'release_dates',
  });
  return transformMovie(data);
};

export const getMovieCredits = async (id: string) => {
  return await fetchFromTMDB(`/movie/${id}/credits`);
};

export const getRecommendations = async (
  id: string,
  page = 1
): Promise<Movie[]> => {
  const data = await fetchFromTMDB(`/movie/${id}/recommendations`, {
    page: page.toString(),
  });
  return data.results.map(transformMovie);
};

export const getAccountDetails = async () => {
   // Note: Account details usually require a session_id or v4 Bearer token with user permissions
   // For simple API key usage, this might be limited.
  return await fetchFromTMDB('/account');
};

export const searchMovies = async (query: string, page = 1): Promise<Movie[]> => {
  if (!query) return [];
  const data = await fetchFromTMDB('/search/movie', { query, page: page.toString() });
  return data.results.map(transformMovie);
};
