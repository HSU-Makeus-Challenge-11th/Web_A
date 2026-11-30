import type { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/tmdb/[...path]">,
) {
  const { path } = await params;
  const [resource, action] = path;
  const isPopular = resource === "movie" && action === "popular";
  const isDetail = resource === "movie" && /^[1-9][0-9]*$/.test(action ?? "");
  const isSearch = resource === "search" && action === "movie";

  if (path.length !== 2 || !(isPopular || isDetail || isSearch)) {
    return Response.json({ message: "지원하지 않는 경로예요." }, { status: 404 });
  }

  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    return Response.json({ message: "TMDB 연결 설정이 필요해요." }, { status: 503 });
  }

  const baseUrl = process.env.TMDB_API_BASE_URL || "https://api.themoviedb.org/3";
  const searchParams = request.nextUrl.searchParams;

  try {
    const url = new URL(`${baseUrl.replace(/\/+$/, "")}/${resource}/${action}`);
    url.searchParams.set("language", "ko-KR");

    if (isPopular || isSearch) {
      url.searchParams.set("page", searchParams.get("page") ?? "1");
    }
    if (isSearch) {
      url.searchParams.set("query", searchParams.get("query") ?? "");
      url.searchParams.set("include_adult", "false");
    }

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return Response.json(
        { message: "TMDB 요청에 실패했어요." },
        { status: response.status },
      );
    }

    return Response.json(await response.json());
  } catch {
    return Response.json({ message: "TMDB에 연결하지 못했어요." }, { status: 502 });
  }
}
