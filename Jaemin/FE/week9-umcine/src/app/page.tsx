import { MovieListPage } from "@/screens/movies/movie-list-page";

export default async function Page({ searchParams }: PageProps<"/">) {
  const { page } = await searchParams;
  const parsedPage = typeof page === "string" ? Number(page) : 1;
  const currentPage = Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 500 ? parsedPage : 1;

  return <MovieListPage page={currentPage} />;
}
