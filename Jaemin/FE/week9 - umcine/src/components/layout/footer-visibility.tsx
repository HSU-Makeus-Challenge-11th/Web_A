"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function FooterVisibility({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/login" || pathname === "/signup" || pathname === "/mypage/edit") {
    return null;
  }
  return children;
}
