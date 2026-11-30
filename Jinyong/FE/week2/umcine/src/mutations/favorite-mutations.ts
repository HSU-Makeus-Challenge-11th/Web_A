import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { addFavorite } from "../api/favorites/add-favorite";
import { removeFavorite } from "../api/favorites/remove-favorite";
import type { FavoriteStatus } from "../api/favorites/models";
import { queryKeys } from "../api/query-keys";

function updateFavoriteCache(
  queryClient: QueryClient,
  movieId: number,
  isFavorite: boolean,
) {
  // 즐겨찾기 여부는 결과를 확실히 알기 때문에 캐시를 직접 바꿈 → 추가 요청 없음
  queryClient.setQueryData<FavoriteStatus>(
    queryKeys.favorites.status(movieId),
    { isFavorite },
  );
  // 목록은 순서와 영화 정보를 다시 맞춰야 해서 다시 조회하도록 무효화
  queryClient.invalidateQueries({ queryKey: queryKeys.favorites.list() });
}

export const favoriteMutations = {
  add: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["favorites", "add"],
      mutationFn: addFavorite,
      onSuccess: (_response, movieId) => {
        updateFavoriteCache(queryClient, movieId, true);
      },
    }),
  remove: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["favorites", "remove"],
      mutationFn: removeFavorite,
      onSuccess: (_response, movieId) => {
        updateFavoriteCache(queryClient, movieId, false);
      },
    }),
};
