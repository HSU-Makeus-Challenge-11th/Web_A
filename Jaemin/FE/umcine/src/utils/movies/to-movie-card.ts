import type { TmdbMovieListItem } from "../../api/movies/models";
import type { Movie } from "../../types/movie";
import { getTmdbPosterUrl } from "./tmdb-image";

export type MovieCardData = Pick<Movie, "id" | "title" | "releaseDate" | "posterPath">;

export function toMovieCard(movie: TmdbMovieListItem): MovieCardData {
  return {
    id: movie.id,
    title: movie.title,
    releaseDate: movie.release_date,
    posterPath: getTmdbPosterUrl(movie.poster_path) ?? "/icons/movie-icons/movie.svg",
  };
}
