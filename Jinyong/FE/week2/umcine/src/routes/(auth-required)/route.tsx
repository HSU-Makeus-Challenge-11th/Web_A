import {
  Navigate,
  Outlet,
  createFileRoute,
  redirect,
} from "@tanstack/react-router";
import { useAuthStore } from "@/stores/auth-store";

// (auth-required) 폴더 안의 페이지가 공통으로 거치는 Layout Route
export const Route = createFileRoute("/(auth-required)")({
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) {
      throw redirect({ to: "/login" });
    }
  },
  component: AuthRequiredLayout,
});

function AuthRequiredLayout() {
  const accessToken = useAuthStore((state) => state.accessToken);

  // 페이지를 보는 중에 토큰이 사라지면(401 등) 로그인 페이지로 이동
  if (!accessToken) {
    return <Navigate to="/login" />;
  }

  return <Outlet />;
}
