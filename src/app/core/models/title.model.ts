export type TitleType = 'movie' | 'tv';

export interface Title {
  id: number;
  type: TitleType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  rating: number;
  genreIds: number[];
  overview: string;
}

export interface WatchlistItem {
  id: number;
  type: TitleType;
  title: string;
  posterPath: string | null;
  addedOn: string;
}

export interface FilterState {
  genres: number[];
  minRating: number;
  yearRange: [number, number];
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface TitleDetail extends Title {
  tagline: string;
  runtimeLabel: string;
  genres: Genre[];
  cast: CastMember[];
  similar: Title[];
}
