import { Link } from "@tanstack/react-router";
import { mutationOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { changeFavorite, getFavoriteStatus } from "@/api/member-records";
import { useMemberId } from "@/hooks/use-member-id";

export function FavoriteButton({ movieId }: { movieId: number }) {
  const memberId = useMemberId();
  if (memberId === null) {
    return <Link to="/login" className="mt-3 inline-block text-sm text-blue-700 underline">로그인하고 즐겨찾기 추가</Link>;
  }
  return <FavoriteControl key={memberId + ":" + movieId} memberId={memberId} movieId={movieId} />;
}

function FavoriteControl({ memberId, movieId }: { memberId: number; movieId: number }) {
  const queryClient = useQueryClient();
  const queryKey = ["favorites", memberId, movieId];
  const status = useQuery({
    queryKey,
    queryFn: ({ signal }) => getFavoriteStatus(movieId, signal),
    retry: false,
  });
  const mutation = useMutation(mutationOptions({
    mutationFn: (isFavorite: boolean) => changeFavorite({ movieId, isFavorite }),
    onSuccess: async (isFavorite) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, isFavorite);
      await queryClient.invalidateQueries({ queryKey: ["favorites", memberId, "list"] });
    },
  }));

  if (status.isError) {
    return <button type="button" className="mt-3 text-sm text-blue-700 underline" onClick={() => void status.refetch()}>즐겨찾기 다시 조회</button>;
  }

  return (
    <div className="mt-3">
      <button type="button" aria-pressed={status.data} disabled={status.isPending || mutation.isPending}
        onClick={() => mutation.mutate(!status.data)}
        className="rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
        {status.isPending ? "즐겨찾기 확인 중" : status.data ? "즐겨찾기 해제" : "즐겨찾기 추가"}
      </button>
      {mutation.isError && <p role="alert" className="mt-2 text-xs text-red-700">즐겨찾기 변경에 실패했어요.</p>}
    </div>
  );
}
