"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "@/stores/auth-store";
import { useBookmarkStore } from "@/stores/bookmark-store";
import { useDisplayStore } from "@/stores/display-store";
import { AuthReadyContext } from "./auth-ready";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000 } },
  }));
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (previous.accessToken && state.accessToken !== previous.accessToken) {
        queryClient.removeQueries({ queryKey: ["members", "me"] });
        queryClient.removeQueries({ queryKey: ["favorites"] });
      }
    });

    let active = true;
    void Promise.resolve(useAuthStore.persist?.rehydrate()).finally(() => {
      if (active) setAuthReady(true);
    });
    void useBookmarkStore.persist?.rehydrate();
    void useDisplayStore.persist?.rehydrate();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthReadyContext.Provider value={authReady}>{children}</AuthReadyContext.Provider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
