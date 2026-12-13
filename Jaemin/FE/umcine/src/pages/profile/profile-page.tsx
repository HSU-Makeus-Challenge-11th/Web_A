import { Link } from "@tanstack/react-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import { getFavorites } from "@/api/member-records";
import { movieDetailQueryOptions } from "@/api/movies/movie-query-options";
import { useMemberId } from "@/hooks/use-member-id";
import { getTmdbPosterUrl } from "@/utils/movies/tmdb-image";
import { MemberInfoState } from "./member-info-state";
import "./profile.css";

export function ProfilePage() {
  return (
    <MemberInfoState>{({ nickname, email }) => <main className="profile-page">
      <div className="profile-heading">
        <h1>내 정보</h1>
        <Link to="/mypage/edit" className="profile-primary">정보 수정</Link>
      </div>
      <section className="profile-summary">
        <h2>기본 정보</h2>
        <div className="profile-details">
          <div className="profile-avatar">
            <img src="/icons/movie-icons/person.svg" alt="프로필" />
          </div>
          <div><span>닉네임</span><strong>{nickname}</strong></div>
          <div><span>이메일</span><strong>{email}</strong></div>
        </div>
      </section>
      <FavoriteMovies />
    </main>}</MemberInfoState>
  );
}

function FavoriteMovies() {
  const memberId = useMemberId();
  const favorites = useQuery({
    queryKey: ["favorites", memberId, "list"],
    queryFn: ({ signal }) => getFavorites(signal),
    enabled: memberId !== null,
    retry: false,
  });
  const movies = useQueries({
    queries: (favorites.data ?? []).map(({ movieId }) => movieDetailQueryOptions(movieId)),
  });

  return (
    <section className="profile-favorites">
      <h2>내 즐겨찾기</h2>
      {memberId === null && <p role="alert">즐겨찾기를 조회할 회원 정보를 확인하지 못했어요.</p>}
      {memberId !== null && favorites.isPending && <p role="status">즐겨찾기를 불러오는 중이에요.</p>}
      {favorites.isError && <button type="button" onClick={() => void favorites.refetch()}>즐겨찾기 다시 조회</button>}
      {favorites.data?.length === 0 && <p>즐겨찾기에 추가한 영화가 없어요.</p>}
      <div className="profile-movies">
        {favorites.data?.map(({ movieId }, index) => {
          const movie = movies[index].data;
          return (
            <article key={movieId}>
              <Link to="/movies/$movieId" params={{ movieId: String(movieId) }}>
                <img src={getTmdbPosterUrl(movie?.poster_path ?? null) ?? "/icons/movie-icons/movie.svg"} alt="" />
                <h3>{movie?.title ?? "영화 #" + movieId}</h3>
              </Link>
              {movie && <p>{movie.release_date}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
