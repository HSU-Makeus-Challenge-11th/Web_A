import { useMutation, useQueryClient } from "@tanstack/react-query";
import { memberMutations } from "../mutations/member-mutations";

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();
  const options = memberMutations.updateMe(queryClient);

  return useMutation({
    ...options,
    onSuccess: (...args) => {
      // 캐시 갱신(옵션)을 먼저 실행하고 화면 안내를 더함
      options.onSuccess?.(...args);
      alert("내 정보 수정에 성공했어요.");
    },
    onError: () => {
      alert("내 정보 수정에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
