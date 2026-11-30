import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      setAccessToken: (accessToken) => set({ accessToken }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() => window.localStorage),
      partialize: (state) => ({ accessToken: state.accessToken }),
      // 서버 HTML(토큰 없음)과 첫 브라우저 렌더가 달라지지 않도록
      // 자동 복원을 끄고 Providers의 useEffect에서 복원함
      skipHydration: true,
    },
  ),
);

// localStorage에서 토큰 복원이 끝났는지 알려 줌 (서버에서는 항상 false)
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
