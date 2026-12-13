"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthReady } from "@/app/auth-ready";

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const ready = useAuthReady();
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();

  useEffect(() => {
    if (ready && !accessToken) router.replace("/login");
  }, [ready, accessToken, router]);

  return ready && accessToken ? children : null;
}
