import { authApi } from "../auth-api";
import type { ApiResponse } from "../models";

export function removeFavorite(movieId: number) {
  return authApi.delete(`favorites/${movieId}`).json<ApiResponse<null>>();
}
