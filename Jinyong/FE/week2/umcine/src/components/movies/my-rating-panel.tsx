import { useState, type SubmitEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { Rating } from "@/api/ratings/models";
import { getMemberRatings } from "@/api/ratings/get-member-ratings";
import { queryKeys } from "@/api/query-keys";
import { useRatingMutations } from "@/hooks/use-rating-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { getMemberIdFromToken } from "@/utils/auth/get-member-id-from-token";
import { cn } from "@/utils/cn";

const MAX_COMMENT_LENGTH = 500;

interface MyRatingPanelProps {
  movieId: number;
}

export function MyRatingPanel({ movieId }: MyRatingPanelProps) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const memberId = getMemberIdFromToken(accessToken);

  return (
    <aside className="flex flex-col gap-2 md:col-span-2 lg:col-span-1 lg:border-l lg:border-gray-200 lg:pl-8">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-gray-900">내 평점</h2>
        <p className="mt-1 text-xs text-gray-400">별점은 필수, 후기는 선택이에요.</p>
      </div>

      {!accessToken ? (
        <p className="mt-1 text-sm text-gray-500">
          <Link to="/login" className="font-semibold text-blue-600">
            로그인
          </Link>
          하면 평점을 남길 수 있어요.
        </p>
      ) : memberId === null ? (
        <p className="mt-1 text-sm text-gray-500">
          회원 정보를 확인하지 못했어요. 다시 로그인해 주세요.
        </p>
      ) : (
        <MyRating movieId={movieId} memberId={memberId} />
      )}
    </aside>
  );
}

function MyRating({ movieId, memberId }: MyRatingPanelProps & { memberId: number }) {
  const ratingsQuery = useQuery({
    queryKey: queryKeys.ratings.byMember(memberId),
    queryFn: () => getMemberRatings(memberId),
  });

  if (ratingsQuery.isPending) {
    return <div className="mt-1 h-48 animate-pulse rounded-xl bg-gray-200" />;
  }

  if (ratingsQuery.isError) {
    return <p className="mt-1 text-sm text-gray-500">내 평점을 불러오지 못했어요.</p>;
  }

  const myRating = ratingsQuery.data.find((rating) => rating.movieId === movieId);

  // 등록·삭제로 평점이 바뀌면 key가 바뀌어 폼이 새 값으로 다시 시작됨
  return (
    <RatingForm
      key={myRating?.ratingId ?? "new"}
      movieId={movieId}
      memberId={memberId}
      myRating={myRating}
    />
  );
}

interface RatingFormProps {
  movieId: number;
  memberId: number;
  myRating: Rating | undefined;
}

function RatingForm({ movieId, memberId, myRating }: RatingFormProps) {
  const [score, setScore] = useState(myRating?.score ?? 0);
  const [comment, setComment] = useState(myRating?.comment ?? "");
  const { createMutation, updateMutation, removeMutation, isPending } =
    useRatingMutations(memberId);

  const trimmedComment = comment.trim();
  const isChanged =
    !myRating ||
    myRating.score !== score ||
    (myRating.comment ?? "") !== trimmedComment;
  const canSubmit =
    score >= 1 &&
    score <= 5 &&
    trimmedComment.length <= MAX_COMMENT_LENGTH &&
    isChanged &&
    !isPending;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    // 후기가 비어 있으면 보내지 않음 (수정 시에는 기존 후기가 비워짐)
    const body = { score, comment: trimmedComment || undefined };

    if (myRating) {
      updateMutation.mutate({ ratingId: myRating.ratingId, ...body });
    } else {
      createMutation.mutate({ movieId, ...body });
    }
  };

  const handleDelete = () => {
    if (!myRating || isPending) return;
    if (!confirm("평점을 삭제할까요?")) return;
    removeMutation.mutate(myRating.ratingId);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <div className="mt-1 flex gap-1.5" role="radiogroup" aria-label="별점">
        {[1, 2, 3, 4, 5].map((value) => {
          const isFilled = value <= score;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === score}
              aria-label={`${value}점`}
              onClick={() => setScore(value)}
              disabled={isPending}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg border",
                isFilled ? "border-yellow-400 bg-yellow-50" : "border-gray-200 bg-white",
              )}
            >
              <img
                src={isFilled ? "/icons/movie-icons/star.svg" : "/icons/movie-icons/star-outline.svg"}
                alt=""
                className={cn("h-4 w-4", isFilled ? "opacity-90" : "opacity-50")}
              />
            </button>
          );
        })}
        {score > 0 && (
          <span className="ml-1 self-center text-sm font-semibold text-gray-700">{score}점</span>
        )}
      </div>

      <textarea
        aria-label="후기"
        placeholder="영화를 보고 느낀 점을 남겨보세요."
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        disabled={isPending}
        className="h-[100px] w-full resize-none rounded-xl border border-gray-200 bg-white p-3 text-sm placeholder:text-gray-400"
      />
      <p
        className={cn(
          "text-right text-xs text-gray-400",
          trimmedComment.length > MAX_COMMENT_LENGTH && "text-red-500",
        )}
      >
        {trimmedComment.length} / {MAX_COMMENT_LENGTH}
      </p>

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-10 w-full rounded-lg bg-gray-900 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {createMutation.isPending || updateMutation.isPending
          ? "저장 중"
          : myRating
            ? "평점 수정"
            : "평점 저장"}
      </button>

      {myRating && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="h-10 w-full rounded-lg border border-red-300 bg-white text-sm font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {removeMutation.isPending ? "삭제 중" : "평점 삭제"}
        </button>
      )}
    </form>
  );
}
