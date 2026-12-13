import { apiClient } from "./api-client";
import { authApi } from "./auth-api";

interface ApiResponse<T> {
  result: T;
}

interface Favorite {
  favoriteId: number;
  movieId: number;
  createdAt: string;
}

export interface Rating {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
}

export async function getFavorites(signal: AbortSignal) {
  const response = await authApi.get("favorites", { signal }).json<ApiResponse<Favorite[]>>();
  return response.result;
}

export async function getFavoriteStatus(movieId: number, signal: AbortSignal) {
  const response = await authApi.get("favorites/" + movieId, { signal })
    .json<ApiResponse<{ isFavorite: boolean }>>();
  return response.result.isFavorite;
}

export async function changeFavorite({ movieId, isFavorite }: { movieId: number; isFavorite: boolean }) {
  if (isFavorite) {
    await authApi.post("favorites", { json: { movieId } });
  } else {
    await authApi.delete("favorites/" + movieId);
  }
  return isFavorite;
}

export function getMemberRatings(memberId: number, signal: AbortSignal) {
  return apiClient.get("members/" + memberId + "/ratings", { signal }).json<Rating[]>();
}

export async function saveRating({ movieId, ratingId, score, comment }: {
  movieId: number;
  ratingId?: number;
  score: number;
  comment: string;
}) {
  const response = await (ratingId === undefined
    ? authApi.post("ratings", { json: { movieId, score, comment } })
    : authApi.patch("ratings/" + ratingId, { json: { score, comment } })
  ).json<ApiResponse<Rating>>();
  return response.result;
}

export async function deleteRating(ratingId: number) {
  await authApi.delete("ratings/" + ratingId);
}
