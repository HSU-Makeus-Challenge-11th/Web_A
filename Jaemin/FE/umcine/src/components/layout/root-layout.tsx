import { Outlet, useRouterState } from "@tanstack/react-router";
import { Header } from "./header";
import { Footer } from "./footer";

export function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  return (
    <div className="flex min-h-dvh flex-col bg-white font-[Arial,sans-serif] text-[#111111]">
      <Header />
      <Outlet />
      {!isAuthPage && pathname !== "/mypage/edit" && <Footer />}
    </div>
  );
}
