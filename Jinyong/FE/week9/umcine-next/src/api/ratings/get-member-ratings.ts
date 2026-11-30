import { apiClient } from "../api-client";
import type { Rating } from "./models";

// 이 API만 공통 응답 형식으로 감싸지 않고 배열을 바로 응답함
export function getMemberRatings(memberId: number) {
  return apiClient.get(`members/${memberId}/ratings`).json<Rating[]>();
}
