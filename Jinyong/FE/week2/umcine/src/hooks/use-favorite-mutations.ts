import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../api/query-keys";
import { favoriteMutations } from "../mutations/favorite-mutations";

export function useFavoriteMutations(movieId: number) {
  const queryClient = useQueryClient();

  // 실패하면 서버의 실제 상태로 다시 맞춤 (이미 등록·해제된 경우 등)
  const handleError = () => {
    alert("즐겨찾기를 변경하지 못했어요. 다시 시도해 주세요.");
    queryClient.invalidateQueries({
      queryKey: queryKeys.favorites.status(movieId),
    });
  };

  const addMutation = useMutation({
    ...favoriteMutations.add(queryClient),
    onError: handleError,
  });
  const removeMutation = useMutation({
    ...favoriteMutations.remove(queryClient),
    onError: handleError,
  });

  return {
    add: () => addMutation.mutate(movieId),
    remove: () => removeMutation.mutate(movieId),
    isPending: addMutation.isPending || removeMutation.isPending,
  };
}
