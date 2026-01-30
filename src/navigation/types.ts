export type Movie = {
  id: string;
  title: string;
  posterPath: string;
  releaseDate: string;
  overview: string;
  popularity?: number;
  voteAverage?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
  status?: string;
  original_language?: string;
  tagline?: string;
  certification?: string;
};

export type RootStackParamList = {
  Landing: undefined;
  HomeTabs: undefined;
  MovieDetails: { movie: Movie };
};
