import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { createRating } from "../api/ratings/create-rating";
import { deleteRating } from "../api/ratings/delete-rating";
import type { Rating } from "../api/ratings/models";
import { updateRating } from "../api/ratings/update-rating";
import { queryKeys } from "../api/query-keys";

// 평점 등록·수정 응답에 평점 전체가 담겨 오므로 내 평점 목록 캐시를 직접 갱신
export const ratingMutations = {
  create: (queryClient: QueryClient, memberId: number) =>
    mutationOptions({
      mutationKey: ["ratings", "create"],
      mutationFn: createRating,
      onSuccess: (response) => {
        queryClient.setQueryData<Rating[]>(
          queryKeys.ratings.byMember(memberId),
          (prev) => [response.result, ...(prev ?? [])],
        );
      },
    }),
  update: (queryClient: QueryClient, memberId: number) =>
    mutationOptions({
      mutationKey: ["ratings", "update"],
      mutationFn: updateRating,
      onSuccess: (response) => {
        queryClient.setQueryData<Rating[]>(
          queryKeys.ratings.byMember(memberId),
          (prev) =>
            prev?.map((rating) =>
              rating.ratingId === response.result.ratingId
                ? response.result
                : rating,
            ),
        );
      },
    }),
  remove: (queryClient: QueryClient, memberId: number) =>
    mutationOptions({
      mutationKey: ["ratings", "delete"],
      mutationFn: deleteRating,
      onSuccess: (_response, ratingId) => {
        queryClient.setQueryData<Rating[]>(
          queryKeys.ratings.byMember(memberId),
          (prev) => prev?.filter((rating) => rating.ratingId !== ratingId),
        );
      },
    }),
};
