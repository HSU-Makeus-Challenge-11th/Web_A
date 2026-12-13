import { FavoriteButton } from "@/components/favorite-button";
import { RatingPanel } from "@/components/movies/rating-panel";
import { Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { movieDetailQueryOptions } from "../../api/movies/movie-query-options";
import type { TmdbMovieDetail } from "../../api/movies/models";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { getTmdbBackdropUrl, getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

export function MovieDetailPage() {
  const { movieId: movieIdParam } = useParams({ from: "/movies/$movieId" });
  const movieId = Number(movieIdParam);
  const isValidMovieId = Number.isInteger(movieId) && movieId > 0;

  const movieDetailQuery = useQuery(movieDetailQueryOptions(movieId));

  if (!isValidMovieId) {
    return (
      <main className="mx-auto w-full max-w-[1120px] px-6 py-16">
        <h1 role="alert" className="mb-6 text-2xl font-bold">올바르지 않은 영화 번호예요.</h1>
        <Link to="/" className="text-blue-600 underline">영화 목록으로 돌아가기</Link>
      </main>
    );
  }

  if (movieDetailQuery.isPending) {
    return <main className="mx-auto w-full max-w-[1120px] px-6 py-16"><p role="status">영화 상세 정보를 불러오는 중이에요.</p></main>;
  }

  if (movieDetailQuery.isError) {
    return (
      <main className="mx-auto w-full max-w-[1120px] px-6 py-16">
        <h1 role="alert" className="mb-6 text-2xl font-bold">{getMovieDetailErrorMessage(movieDetailQuery.error)}</h1>
        <button type="button" className="mr-4 cursor-pointer rounded-md border px-4 py-2" onClick={() => void movieDetailQuery.refetch()}>다시 시도</button>
        <Link to="/" className="text-blue-600 underline">영화 목록으로 돌아가기</Link>
      </main>
    );
  }

  return <MovieDetail key={movieDetailQuery.data.id} movie={movieDetailQuery.data} />;
}

function MovieDetail({ movie }: { movie: TmdbMovieDetail }) {
  return (
    <main className="flex w-full flex-1 flex-col bg-[#f6f7f9]">
      <section className="relative isolate bg-gray-900 text-white">
        {movie.backdrop_path && <img className="absolute inset-0 -z-20 h-full w-full object-cover object-center" src={getTmdbBackdropUrl(movie.backdrop_path) ?? undefined} alt="" aria-hidden="true" />}
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/65 via-black/20 to-transparent" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/45 to-transparent" aria-hidden="true" />
        <div className="mx-auto flex min-h-[300px] max-w-[1280px] flex-col justify-between gap-16 px-4 py-6 sm:min-h-[320px] sm:px-6 lg:px-16">
          <Link to="/" className="flex w-fit items-center gap-2 text-xs hover:underline">
            <span aria-hidden="true" className="text-2xl leading-none">‹</span> 영화 목록
          </Link>
          <div>
            <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{movie.title}</h1>
            <p className="mt-2 text-xs">{movie.original_title}</p>
            <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs font-semibold">
              <p>{movie.release_date || "개봉일 미정"}</p>
              <p>{movie.genres.map((genre) => genre.name).join(" · ")}</p>
              <p>{movie.runtime ? `${movie.runtime}분` : "상영 시간 정보 없음"}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1280px] flex-1 content-start gap-7 px-4 py-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:px-6 lg:min-h-[460px] lg:grid-cols-[180px_minmax(0,1fr)_320px] lg:px-16">
        <img className="aspect-[2/3] w-[180px] rounded-lg object-cover shadow-xl" src={getTmdbPosterUrl(movie.poster_path) ?? "/icons/movie-icons/movie.svg"} alt={`${movie.title} 포스터`} />
        <section className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight">{movie.tagline}</h2>
          <p className="mt-3 text-xs leading-6 whitespace-pre-line text-[#6b7280]">{movie.overview || "등록된 줄거리가 없어요."}</p>
          <FavoriteButton movieId={movie.id} />
        </section>

        <RatingPanel movieId={movie.id} />
      </div>
    </main>
  );
}
