import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import { deleteRating, getMemberRatings, saveRating, type Rating } from "@/api/member-records";
import { useMemberId } from "@/hooks/use-member-id";
import { cn } from "@/utils/cn";

export function RatingPanel({ movieId }: { movieId: number }) {
  const memberId = useMemberId();
  return (
    <section className="border-t border-[#e5e7eb] pt-6 sm:col-span-2 lg:col-span-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
      <h2 className="text-lg font-bold">내 평점</h2>
      {memberId === null
        ? <Link to="/login" className="text-sm text-blue-700 underline">로그인하고 평점 남기기</Link>
        : <MemberRating key={memberId + ":" + movieId} memberId={memberId} movieId={movieId} />}
    </section>
  );
}

function MemberRating({ memberId, movieId }: { memberId: number; movieId: number }) {
  const queryClient = useQueryClient();
  const queryKey = ["ratings", memberId];
  const ratings = useQuery({
    queryKey,
    queryFn: ({ signal }) => getMemberRatings(memberId, signal),
    retry: false,
  });
  const savedRating = ratings.data?.find((entry) => entry.movieId === movieId);
  const save = useMutation({
    mutationFn: ({ score, comment }: { score: number; comment: string }) =>
      saveRating({ movieId, ratingId: savedRating?.ratingId, score, comment }),
    onSuccess: async (rating) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Rating[]>(queryKey, (previous) => [
        ...(previous ?? []).filter((entry) => entry.movieId !== movieId),
        rating,
      ]);
    },
  });
  const remove = useMutation({
    mutationFn: deleteRating,
    onSuccess: async (_, ratingId) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Rating[]>(queryKey, (previous) =>
        previous?.filter((entry) => entry.ratingId !== ratingId),
      );
    },
  });

  if (ratings.isPending) return <p role="status">평점을 불러오는 중이에요.</p>;
  if (ratings.isError) return <button type="button" onClick={() => void ratings.refetch()}>평점 다시 조회</button>;

  return (
    <>
      <RatingForm key={JSON.stringify(savedRating ?? null)} savedRating={savedRating}
        pending={save.isPending || remove.isPending}
        onSave={(score, comment) => { remove.reset(); save.mutate({ score, comment }); }}
        onDelete={savedRating ? () => { save.reset(); remove.mutate(savedRating.ratingId); } : undefined}
      />
      {save.isError && <p role="alert" className="mt-2 text-sm text-red-700">평점을 저장하지 못했어요.</p>}
      {remove.isError && <p role="alert" className="mt-2 text-sm text-red-700">평점을 삭제하지 못했어요.</p>}
    </>
  );
}

function RatingForm({ savedRating, pending, onSave, onDelete }: {
  savedRating?: Rating;
  pending: boolean;
  onSave: (score: number, comment: string) => void;
  onDelete?: () => void;
}) {
  const [score, setScore] = useState(savedRating?.score ?? 0);
  const [comment, setComment] = useState(savedRating?.comment ?? "");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (score && !pending) onSave(score, comment.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <p className="mt-1 text-[11px] text-gray-500">별점을 골라, 후기는 선택이에요.</p>
      <fieldset disabled={pending}>
        <div role="group" aria-label="별점 선택" className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" aria-label={value + "점"} aria-pressed={score === value} onClick={() => setScore(value)}
              className={cn("flex size-9 items-center justify-center rounded-md border border-[#e1e5eb] bg-white text-2xl", value <= score ? "text-blue-700" : "text-gray-500")}>
              <span aria-hidden="true">★</span>
            </button>
          ))}
        </div>
        <textarea aria-label="영화 후기" placeholder="영화를 보고 느낀 점을 남겨보세요." value={comment}
          maxLength={500} onChange={(event) => setComment(event.target.value)}
          className="mt-2 block min-h-[90px] w-full resize-y rounded-md border border-[#e1e5eb] bg-white p-3 text-xs" />
        <button type="submit" disabled={!score} className="mt-2 w-full rounded-md bg-[#18191c] py-2.5 text-xs font-semibold text-white disabled:opacity-60">
          {savedRating ? "평점 수정" : "평점 저장"}
        </button>
        {onDelete && <button type="button" className="mt-2 text-sm text-red-700 underline" onClick={onDelete}>평점 삭제</button>}
      </fieldset>
      {pending && <p role="status" className="mt-2 text-sm">평점을 처리 중이에요.</p>}
    </form>
  );
}
