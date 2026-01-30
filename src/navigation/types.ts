export type Movie = {
  id: string;
  title: string;
  posterPath: string;
  releaseDate: string;
  overview: string;
  popularity?: number;
  voteAverage?: number;
};

export type RootStackParamList = {
  HomeTabs: undefined;
  MovieDetails: { movie: Movie };
};
