"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const shouldRedirect = isHydrated && !accessToken;

  // 토큰이 없거나 보는 중에 사라지면(401 등) 로그인 페이지로 이동
  useEffect(() => {
    if (shouldRedirect) {
      router.replace("/login");
    }
  }, [shouldRedirect, router]);

  if (!isHydrated || !accessToken) {
    return (
      <main className="mx-auto w-full max-w-[1328px] px-6 py-16">
        <p className="text-sm text-gray-500">로그인 상태를 확인하는 중이에요.</p>
      </main>
    );
  }

  return children;
}
