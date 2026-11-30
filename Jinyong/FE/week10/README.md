# UMCine 배포 워크북 미션

## 필수 미션 기록

이번에는 `week9/umcine-next`의 로컬 운영 빌드까지 검증했다. Vercel 운영 주소에서의 기능 점검과 Git 푸시를 통한 자동 배포 확인은 남아 있다.

### 핵심 변경

- 홈 제목을 `지금 인기 있는 영화`로 변경했다.
- 브라우저는 같은 출처의 `/api/tmdb/`로 요청한다. Next.js Route Handler가 인기 영화 목록, 영화 상세, 영화 검색 요청에 서버 환경 변수 `TMDB_ACCESS_TOKEN`을 사용한다. [Route Handler](../week9/umcine-next/src/app/api/tmdb/%5B...path%5D/route.ts)

```ts
export const tmdbClient = ky.create({
  baseUrl: "/api/tmdb/",
});
```

### 최종 확인 결과

| 확인 항목 | 로컬 운영 빌드 결과 |
| --- | --- |
| 빌드 및 타입 검사 | Next.js 운영 빌드와 타입 검사 통과. ESLint 오류 0개, 기존 `<img>` 경고 19개 |
| 영화 조회 | 실제 TMDB API로 인기 영화 목록, 페이지 이동, 제목순 정렬, 검색, 상세, 존재하지 않는 영화의 안내 문구 확인 |
| 브라우저 저장 | 북마크를 추가하고 새로고침한 뒤에도 유지되는 것을 확인 |
| 인증 진입 | 비로그인 상태에서 `/my`와 `/my/edit`에 접속하면 `/login`으로 이동. 실제 실습 API로 이메일·닉네임 중복 확인 |
| 로그인 후 기능 | 모의 회원 API로 가입, 로그인, 새로고침 후 로그인 유지, 내 정보 조회와 닉네임 수정, 즐겨찾기 추가·조회·해제, 평점 등록·수정·삭제 확인 |
| 토큰 | 생성된 브라우저 JavaScript 파일 22개에서 TMDB 토큰 값이 포함되지 않았음을 확인 |

## Vercel 연결 시 사용할 설정

- 프레임워크 프리셋은 Next.js, Root Directory는 `week9/umcine-next`다. [Vercel 모노레포 안내](https://vercel.com/docs/monorepos)
- Production과 Preview의 환경 변수로 `TMDB_ACCESS_TOKEN`과 `NEXT_PUBLIC_API_BASE_URL`을 등록한다. `TMDB_API_BASE_URL`을 생략하면 `https://api.themoviedb.org/3`을 사용한다. 환경 변수를 바꾼 뒤에는 새 배포가 필요하다. [Vercel 환경 변수 안내](https://vercel.com/docs/environment-variables)
