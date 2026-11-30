// 여러 화면이 같은 캐시를 쓰도록 query key를 한곳에서 관리
export const queryKeys = {
  me: ["members", "me"] as const,
  favorites: {
    all: ["favorites"] as const,
    list: () => ["favorites", "list"] as const,
    status: (movieId: number) => ["favorites", "status", movieId] as const,
  },
  ratings: {
    byMember: (memberId: number) => ["ratings", "member", memberId] as const,
  },
  movieDetail: (movieId: number) => ["movies", "detail", movieId] as const,
};
