import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CastMember, Genre, Title, TitleDetail, TitleType } from '../models/title.model';

interface TmdbListResponse<T> {
  results: T[];
}

interface TmdbGenreResponse {
  genres: Genre[];
}

interface TmdbCreditResponse {
  cast: Array<{
    id: number;
    name: string;
    character?: string;
    profile_path: string | null;
  }>;
}

type TmdbTitle = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  overview?: string;
};

type TmdbDetail = TmdbTitle & {
  tagline?: string;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  genres?: Genre[];
};

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://api.themoviedb.org/3';
  private readonly imageBase = 'https://image.tmdb.org/t/p';

  readonly hasApiKey = environment.tmdbApiKey.trim().length > 0;

  imageUrl(path: string | null, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w342'): string {
    return path ? `${this.imageBase}/${size}${path}` : 'assets/poster-placeholder.svg';
  }

  trending(): Observable<Title[]> {
    return this.get<TmdbListResponse<TmdbTitle>>('/trending/all/week').pipe(
      map((response) => response.results.map((item) => this.toTitle(item)).filter(Boolean) as Title[])
    );
  }

  nowPlaying(): Observable<Title[]> {
    return this.get<TmdbListResponse<TmdbTitle>>('/movie/now_playing').pipe(
      map((response) => response.results.map((item) => this.toTitle({ ...item, media_type: 'movie' })))
    );
  }

  popular(type: TitleType): Observable<Title[]> {
    return this.get<TmdbListResponse<TmdbTitle>>(`/${type}/popular`).pipe(
      map((response) => response.results.map((item) => this.toTitle({ ...item, media_type: type })))
    );
  }

  search(query: string): Observable<Title[]> {
    if (!query.trim()) {
      return of([]);
    }

    return this.get<TmdbListResponse<TmdbTitle>>('/search/multi', { query: query.trim(), include_adult: 'false' }).pipe(
      map((response) => response.results.map((item) => this.toTitle(item)).filter(Boolean) as Title[])
    );
  }

  genres(): Observable<Genre[]> {
    return forkJoin([
      this.get<TmdbGenreResponse>('/genre/movie/list'),
      this.get<TmdbGenreResponse>('/genre/tv/list')
    ]).pipe(
      map(([movie, tv]) => {
        const genres = new Map<number, Genre>();
        [...movie.genres, ...tv.genres].forEach((genre) => genres.set(genre.id, genre));
        return [...genres.values()].sort((a, b) => a.name.localeCompare(b.name));
      })
    );
  }

  details(type: TitleType, id: number): Observable<TitleDetail> {
    return forkJoin({
      detail: this.get<TmdbDetail>(`/${type}/${id}`),
      credits: this.get<TmdbCreditResponse>(`/${type}/${id}/credits`),
      similar: this.get<TmdbListResponse<TmdbTitle>>(`/${type}/${id}/similar`)
    }).pipe(
      map(({ detail, credits, similar }) => ({
        ...this.toTitle({ ...detail, media_type: type }),
        tagline: detail.tagline ?? '',
        runtimeLabel: this.runtimeLabel(type, detail),
        genres: detail.genres ?? [],
        genreIds: (detail.genres ?? []).map((genre) => genre.id),
        cast: credits.cast.slice(0, 8).map((member): CastMember => ({
          id: member.id,
          name: member.name,
          character: member.character ?? '',
          profilePath: member.profile_path
        })),
        similar: similar.results.slice(0, 12).map((item) => this.toTitle({ ...item, media_type: type }))
      }))
    );
  }

  discoverWithFilters(type: TitleType, genres: number[], yearRange: [number, number], minRating: number): Observable<Title[]> {
    const yearKey = type === 'movie' ? 'primary_release_date' : 'first_air_date';
    return this.get<TmdbListResponse<TmdbTitle>>(`/discover/${type}`, {
      sort_by: 'popularity.desc',
      with_genres: genres.join(','),
      'vote_average.gte': String(minRating),
      [`${yearKey}.gte`]: `${yearRange[0]}-01-01`,
      [`${yearKey}.lte`]: `${yearRange[1]}-12-31`
    }).pipe(map((response) => response.results.map((item) => this.toTitle({ ...item, media_type: type }))));
  }

  private get<T>(path: string, params: Record<string, string> = {}): Observable<T> {
    if (!this.hasApiKey) {
      return of({ results: [], genres: [], cast: [] } as T);
    }

    const httpParams = Object.entries({ api_key: environment.tmdbApiKey, language: 'en-US', ...params })
      .filter(([, value]) => value !== '')
      .reduce((acc, [key, value]) => acc.set(key, value), new HttpParams());

    return this.http.get<T>(`${this.apiUrl}${path}`, { params: httpParams });
  }

  private toTitle(item: TmdbTitle): Title {
    const type = this.resolveType(item);
    return {
      id: item.id,
      type,
      title: type === 'movie' ? item.title ?? 'Untitled movie' : item.name ?? 'Untitled show',
      posterPath: item.poster_path,
      backdropPath: item.backdrop_path,
      releaseDate: type === 'movie' ? item.release_date ?? '' : item.first_air_date ?? '',
      rating: Number((item.vote_average ?? 0).toFixed(1)),
      genreIds: item.genre_ids ?? [],
      overview: item.overview ?? ''
    };
  }

  private resolveType(item: TmdbTitle): TitleType {
    return item.media_type === 'tv' || (!item.title && item.name) ? 'tv' : 'movie';
  }

  private runtimeLabel(type: TitleType, detail: TmdbDetail): string {
    if (type === 'movie' && detail.runtime) {
      const hours = Math.floor(detail.runtime / 60);
      const minutes = detail.runtime % 60;
      return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
    }

    if (type === 'tv') {
      const seasons = detail.number_of_seasons ? `${detail.number_of_seasons} season${detail.number_of_seasons === 1 ? '' : 's'}` : '';
      const episode = detail.episode_run_time?.[0] ? `${detail.episode_run_time[0]}m episodes` : '';
      return [seasons, episode].filter(Boolean).join(' | ');
    }

    return '';
  }
}
