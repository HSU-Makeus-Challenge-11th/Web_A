import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import Pagination from "../../components/movies/pagination";
import { meQueryOptions } from "@/api/members/me";
import { getFavorites } from "@/api/favorites/get-favorites";
import { getMovieDetail } from "@/api/movies/get-movie-detail";
import { queryKeys } from "@/api/query-keys";
import { getTmdbPosterUrl } from "@/utils/movies/tmdb-image";

const VALUE_SKELETON_CLASS = "inline-block h-4 w-24 animate-pulse rounded bg-gray-200";
const FAVORITES_PER_PAGE = 10;

export function MyPage() {
  const [page, setPage] = useState(1);
  // 헤더와 같은 query key라서 캐시를 함께 사용함
  const meQuery = useQuery(meQueryOptions());

  const favoritesQuery = useQuery({
    queryKey: queryKeys.favorites.list(),
    queryFn: getFavorites,
  });

  // 최근에 즐겨찾기한 영화부터 표시
  const favorites = [...(favoritesQuery.data ?? [])].sort(
    (a, b) => b.favoriteId - a.favoriteId,
  );
  const totalPages = Math.max(1, Math.ceil(favorites.length / FAVORITES_PER_PAGE));
  // 즐겨찾기를 해제해 페이지 수가 줄어들어도 빈 페이지가 보이지 않게 함
  const currentPage = Math.min(page, totalPages);
  const pageFavorites = favorites.slice(
    (currentPage - 1) * FAVORITES_PER_PAGE,
    currentPage * FAVORITES_PER_PAGE,
  );

  // 즐겨찾기 API는 movieId만 주므로 영화 정보는 TMDB에서 가져옴
  // 영화 상세 페이지와 같은 query key를 써서 이미 본 영화는 캐시를 재사용함
  const movieQueries = useQueries({
    queries: pageFavorites.map((favorite) => ({
      queryKey: queryKeys.movieDetail(favorite.movieId),
      queryFn: () => getMovieDetail(favorite.movieId),
    })),
  });

  return (
    <main className="mx-auto w-full max-w-332 px-6 pt-8 pb-16">
      <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
          내 정보
        </h1>
        <Link
          to="/my/edit"
          className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white"
        >
          정보 수정
        </Link>
      </div>

      <section className="border-b border-gray-200 py-6">
        <h2 className="text-lg font-bold text-gray-900">기본 정보</h2>
        <div className="mt-4 flex items-center gap-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gray-200">
            <img
              src="/icons/movie-icons/person.svg"
              alt=""
              className="h-9 w-9"
            />
          </div>
          <dl className="flex flex-wrap gap-x-4 gap-y-3">
            <div className="w-98">
              <dt className="text-xs text-gray-400">닉네임</dt>
              <dd className="mt-1 text-sm font-bold text-gray-900">
                {meQuery.isLoading ? (
                  <span className={VALUE_SKELETON_CLASS} />
                ) : (
                  (meQuery.data?.nickname ?? "-")
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">이메일</dt>
              <dd className="mt-1 text-sm font-bold text-gray-900">
                {meQuery.isLoading ? (
                  <span className={VALUE_SKELETON_CLASS} />
                ) : (
                  (meQuery.data?.email ?? "-")
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="pt-6">
        <h2 className="text-lg font-bold text-gray-900">
          내 즐겨찾기
          {favoritesQuery.isSuccess && (
            <span className="ml-2 text-sm font-semibold text-gray-400">
              {favorites.length}
            </span>
          )}
        </h2>

        {favoritesQuery.isPending ? (
          <p className="mt-4 text-sm text-gray-500">즐겨찾기를 불러오는 중이에요.</p>
        ) : favoritesQuery.isError ? (
          <p className="mt-4 text-sm text-gray-500">즐겨찾기를 불러오지 못했어요.</p>
        ) : favorites.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            아직 즐겨찾기한 영화가 없어요. 영화 상세 페이지에서 추가해 보세요.
          </p>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {pageFavorites.map((favorite, index) => {
                const movie = movieQueries[index]?.data;
                const posterUrl = movie ? getTmdbPosterUrl(movie.poster_path) : null;

                return (
                  <Link
                    key={favorite.favoriteId}
                    to="/movies/$movieId"
                    params={{ movieId: String(favorite.movieId) }}
                    className="flex flex-col gap-2"
                  >
                    {posterUrl ? (
                      <img
                        src={posterUrl}
                        alt={`${movie?.title} 포스터`}
                        className="block aspect-7/8 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        className={`flex aspect-7/8 w-full items-center justify-center rounded-xl bg-gray-200 text-sm text-gray-500 ${movie ? "" : "animate-pulse"}`}
                      >
                        {movie ? "이미지 없음" : ""}
                      </div>
                    )}
                    <div className="flex flex-col gap-1">
                      <span className="truncate text-base leading-tight font-bold tracking-tight text-gray-900">
                        {movie?.title ?? "불러오는 중"}
                      </span>
                      <span className="text-sm leading-none text-gray-400">
                        {movie?.release_date ?? ""}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </main>
  );
}
