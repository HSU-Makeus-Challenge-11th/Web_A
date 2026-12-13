import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/api/members/me";
import { useAuthStore } from "@/stores/auth-store";

export function Header() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const navigate = useNavigate();
  return (
    <header className="flex min-h-[90px] flex-wrap items-center justify-between gap-4 border-b border-[#dfe3eb] bg-white px-4 py-5 sm:px-6 lg:px-20">
      <div className="flex items-center gap-6 sm:gap-12">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="flex size-8 items-center justify-center rounded-lg border-2 border-[#191b1f]"><img className="size-6" src="/icons/movie-icons/movie.svg" alt="" /></span>
          <span>UMCine</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm sm:gap-8" aria-label="주 메뉴">
          <Link
            to="/"
            activeOptions={{ exact: true }}
          >
            {({ isActive }) => (
              <span className={cn("text-[#777777]", isActive && "font-semibold text-[#111111]")}>영화</span>
            )}
          </Link>

          <Link to="/search" activeOptions={{ exact: true, includeSearch: false }}>
            {({ isActive }) => (
              <span className={cn("text-[#777777]", isActive && "font-semibold text-[#111111] underline underline-offset-4")}>검색</span>
            )}
          </Link>

          <Link to="/mypage" activeProps={{ className: "font-semibold text-[#191b1f] underline underline-offset-4" }} className="hidden text-[#777777] sm:block">
            내 정보
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link to="/search" className="flex size-[42px] items-center justify-center rounded-lg border border-[#dfe3eb]" aria-label="검색">
          <img className="size-5" src="/icons/movie-icons/search.svg" alt="" />
        </Link>

        {!accessToken ? (
          <Link to="/login" className="rounded-lg bg-[#2860ee] px-[18px] py-[10px] text-sm font-bold text-white">로그인</Link>
        ) : meQuery.isLoading ? (
          <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
        ) : (
          <Link to="/mypage">마이페이지</Link>
        )}
        {accessToken && (
          <button type="button" onClick={() => {
            useAuthStore.getState().setAccessToken(null);
            void navigate({ to: "/" });
          }} className="rounded-lg bg-[#2860ee] px-[18px] py-[10px] text-sm font-bold text-white">로그아웃</button>
        )}
      </div>
    </header>
  );
}
