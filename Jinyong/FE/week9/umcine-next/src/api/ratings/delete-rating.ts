import { authApi } from "../auth-api";
import type { ApiResponse } from "../models";

export function deleteRating(ratingId: number) {
  return authApi.delete(`ratings/${ratingId}`).json<ApiResponse<null>>();
}
