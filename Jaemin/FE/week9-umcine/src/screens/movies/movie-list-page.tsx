"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { movieListQueryOptions } from "../../api/movies/movie-query-options";
import { toMovieCard } from "../../utils/movies/to-movie-card";
import MovieGrid from "../../components/movies/movie-grid";
import Pagination from "../../components/movies/pagination";
import { useDisplayStore } from "../../stores/display-store";

export function MovieListPage({ page }: { page: number }) {
  const router = useRouter();
  const cardSize = useDisplayStore((state) => state.cardSize);
  const setCardSize = useDisplayStore((state) => state.setCardSize);

  const moviesQuery = useQuery(movieListQueryOptions(page));

  const movies = moviesQuery.data?.results ?? [];
  const totalPages = Math.min(moviesQuery.data?.total_pages ?? 0, 500);

  const handlePageChange = (nextPage: number) => {
    router.push(nextPage === 1 ? "/" : `/?page=${nextPage}`);
  };

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">지금 인기 있는 영화</h1>
        <div role="group" aria-label="영화 카드 크기" className="flex items-center gap-2">
          <span className="text-sm text-gray-500">카드 크기</span>
          {(["small", "large"] as const).map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={cardSize === size}
              onClick={() => setCardSize(size)}
              className={`cursor-pointer rounded-md border px-3 py-2 text-sm ${cardSize === size ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-700"}`}
            >
              {size === "small" ? "작게" : "크게"}
            </button>
          ))}
        </div>
      </div>

      {moviesQuery.isPending ? (
        <p role="status">영화 목록을 불러오는 중이에요.</p>
      ) : moviesQuery.isError ? (
        <div>
          <p role="alert">{moviesQuery.error.message}</p>
          <button type="button" className="mt-3 cursor-pointer rounded-md border px-4 py-2" onClick={() => void moviesQuery.refetch()}>다시 시도</button>
        </div>
      ) : movies.length === 0 ? (
        <p role="status">표시할 영화가 없어요.</p>
      ) : (
        <>
          <MovieGrid movies={movies.map(toMovieCard)} cardSize={cardSize} />
          <Pagination currentPage={page} onPageChange={handlePageChange} totalPages={totalPages} />
        </>
      )}

    </main>
  );
}
