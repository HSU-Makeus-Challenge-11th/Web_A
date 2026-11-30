import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ratingMutations } from "../mutations/rating-mutations";

export function useRatingMutations(memberId: number) {
  const queryClient = useQueryClient();
  const createOptions = ratingMutations.create(queryClient, memberId);
  const updateOptions = ratingMutations.update(queryClient, memberId);
  const removeOptions = ratingMutations.remove(queryClient, memberId);

  const createMutation = useMutation({
    ...createOptions,
    onSuccess: (...args) => {
      createOptions.onSuccess?.(...args);
      alert("평점을 등록했어요.");
    },
    onError: () => alert("평점을 등록하지 못했어요. 다시 시도해 주세요."),
  });
  const updateMutation = useMutation({
    ...updateOptions,
    onSuccess: (...args) => {
      updateOptions.onSuccess?.(...args);
      alert("평점을 수정했어요.");
    },
    onError: () => alert("평점을 수정하지 못했어요. 다시 시도해 주세요."),
  });
  const removeMutation = useMutation({
    ...removeOptions,
    onSuccess: (...args) => {
      removeOptions.onSuccess?.(...args);
      alert("평점을 삭제했어요.");
    },
    onError: () => alert("평점을 삭제하지 못했어요. 다시 시도해 주세요."),
  });

  return {
    createMutation,
    updateMutation,
    removeMutation,
    isPending:
      createMutation.isPending ||
      updateMutation.isPending ||
      removeMutation.isPending,
  };
}
