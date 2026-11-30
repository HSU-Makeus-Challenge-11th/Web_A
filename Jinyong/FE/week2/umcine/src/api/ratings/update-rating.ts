import { authApi } from "../auth-api";
import type { ApiResponse } from "../models";
import type { Rating } from "./models";

export interface UpdateRatingRequest {
  ratingId: number;
  score: number;
  // 빼고 보내면 기존 후기가 null로 바뀜 (전체 교체)
  comment?: string;
}

export function updateRating({ ratingId, ...body }: UpdateRatingRequest) {
  return authApi
    .patch(`ratings/${ratingId}`, { json: body })
    .json<ApiResponse<Rating>>();
}
