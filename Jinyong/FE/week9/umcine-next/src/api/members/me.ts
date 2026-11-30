import { queryOptions } from "@tanstack/react-query";
import { authApi } from "../auth-api";
import type { ApiResponse } from "../models";
import { queryKeys } from "../query-keys";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

export async function getMe(): Promise<MemberInfo> {
  const response = await authApi
    .get("members/me")
    .json<ApiResponse<MemberInfo>>();
  return response.result;
}

// 헤더, 마이페이지, 내 정보 수정이 같은 설정으로 같은 캐시를 사용
export const meQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.me,
    queryFn: getMe,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
