import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getFavoriteStatus } from "@/api/favorites/get-favorite-status";
import { queryKeys } from "@/api/query-keys";
import { useFavoriteMutations } from "@/hooks/use-favorite-mutations";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/utils/cn";

interface FavoriteButtonProps {
  movieId: number;
}

const BUTTON_CLASS =
  "flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold";

export function FavoriteButton({ movieId }: FavoriteButtonProps) {
  const accessToken = useAuthStore((state) => state.accessToken);

  if (!accessToken) {
    return (
      <Link to="/login" className={cn(BUTTON_CLASS, "bg-blue-600 text-white")}>
        <img src="/icons/movie-icons/bookmark-outline.svg" alt="" className="h-4 w-4 brightness-0 invert" />
        로그인하고 즐겨찾기
      </Link>
    );
  }

  return <FavoriteToggle movieId={movieId} />;
}

function FavoriteToggle({ movieId }: FavoriteButtonProps) {
  const statusQuery = useQuery({
    queryKey: queryKeys.favorites.status(movieId),
    queryFn: () => getFavoriteStatus(movieId),
  });
  const favorite = useFavoriteMutations(movieId);

  if (statusQuery.isPending) {
    return <span className="h-10 w-32 animate-pulse rounded-lg bg-gray-200" />;
  }

  const isFavorite = statusQuery.data?.isFavorite ?? false;

  return (
    <button
      type="button"
      onClick={isFavorite ? favorite.remove : favorite.add}
      disabled={favorite.isPending || statusQuery.isError}
      aria-pressed={isFavorite}
      className={cn(
        BUTTON_CLASS,
        "disabled:cursor-not-allowed disabled:opacity-60",
        isFavorite
          ? "border border-blue-600 bg-white text-blue-600"
          : "bg-blue-600 text-white",
      )}
    >
      <img
        src={
          isFavorite
            ? "/icons/movie-icons/bookmark.svg"
            : "/icons/movie-icons/bookmark-outline.svg"
        }
        alt=""
        className={cn("h-4 w-4", !isFavorite && "brightness-0 invert")}
      />
      {favorite.isPending
        ? "변경 중"
        : isFavorite
          ? "즐겨찾기 해제"
          : "즐겨찾기 추가"}
    </button>
  );
}
