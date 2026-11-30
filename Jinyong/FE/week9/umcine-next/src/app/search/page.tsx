import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
};

export default function SearchRoute() {
  // SearchPage는 useSearchParams로 ?query=를 읽으므로 Suspense 경계가 필요함
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
