import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { updateMe } from "../api/members/update-me";
import type { MemberInfo } from "../api/members/me";
import { queryKeys } from "../api/query-keys";

export const memberMutations = {
  // 응답에 수정된 내 정보 전체가 담겨 오므로 setQueryData로 캐시를 바로 교체
  updateMe: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["members", "me", "update"],
      mutationFn: updateMe,
      onSuccess: (response) => {
        queryClient.setQueryData<MemberInfo>(queryKeys.me, response.result);
      },
    }),
};
