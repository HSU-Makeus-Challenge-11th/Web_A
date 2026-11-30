import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";

// (auth-required) 폴더 안의 페이지가 공통으로 거치는 레이아웃
// 토큰이 localStorage에 있어서 서버는 로그인 여부를 알 수 없으므로
// 검사는 Client Component인 AuthGuard가 브라우저에서 함
export default function AuthRequiredLayout({ children }: { children: ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
