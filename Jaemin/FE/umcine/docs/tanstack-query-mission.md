# 필수 미션: 기존 영화 화면에 TanStack Query 적용하기

## 핵심 구현

기존 검색 폼, 영화 카드, 상세 화면과 평점 UI를 유지하고 서버 데이터 조회를 `useQuery`로 관리한다. 입력값, 페이지 번호와 평점은 클라이언트 상태로 유지한다.

| 화면 | query key | 요청 조건 | staleTime |
| --- | --- | --- | --- |
| 목록 | `["movies", "list", { page }]` | 페이지별 조회 | 전역 60초 |
| 검색 | `["movies", "search", { query: normalizedQuery }]` | 공백을 제거한 검색어가 있을 때 | 전역 60초 |
| 상세 | `["movies", "detail", movieId]` | 영화 번호가 0보다 큰 정수일 때 | 개별 30초 |

`src/main.tsx`에서 컴포넌트 밖에 생성한 `QueryClient`를 `QueryClientProvider`로 공유한다. `ReactQueryDevtools`도 연결되어 있다. `gcTime`은 브라우저 기본값인 5분을 사용한다.

- 목록: `isPending` → `isError` → 빈 목록 → 영화 목록 순서로 표시한다.
- 검색: 검색어 없음 → `isLoading` → `isError` → 성공 시 빈 결과 또는 검색 결과를 표시한다.
- 상세: 잘못된 번호 → `isPending` → `isError` → 상세 정보를 표시한다. 없는 영화의 API 오류는 `getMovieDetailErrorMessage`로 안내한다.
- 오류 화면의 다시 시도 버튼은 각 query의 `refetch()`를 호출한다.

## 실행한 검증

- `npm.cmd run build`: 통과.
- `npm.cmd run lint`: 통과.
- 설치된 TanStack Query의 `QueryClient`와 `QueryObserver`로 캐시 동작을 별도 검증했다. 샘플 응답을 사용했으며 실제 TMDB API나 브라우저 화면을 검증한 결과는 아니다.
  - 목록 1 → 2 → 1, 같은 검색과 상세를 반복 조회했을 때 서로 다른 key 4개에 대해 조회 함수가 각각 한 번만 실행됐다.
  - 빈 검색어의 `enabled: false`에서는 요청이 실행되지 않고 `isPending: true`, `isLoading: false`였다.
  - 상세 데이터의 조회 시각을 30초 이전으로 조정했을 때 `stale`이 되었으며 데이터는 캐시에 남아 있었다. 실제 30초 대기 검증은 아니다.

## 브라우저에서 최종 확인할 항목

이번 실행 환경에는 연결된 브라우저가 없고 내장 브라우저도 사용할 수 없어 아래 UI 검증은 아직 수행하지 못했다.

1. `npm.cmd run dev`로 실행하고 브라우저 개발자 도구의 Network에서 Fetch/XHR를 선택한다. 페이지 이동 기록을 보려면 Preserve log를 켠다. 새로고침은 메모리 캐시를 초기화하므로 재방문은 앱의 링크와 페이지 버튼으로 한다.
2. React Query 개발자 도구를 열고 목록에서 1 → 2 → 1페이지로 이동한다. 각 페이지 key가 따로 생기고, 첫 조회 후 60초 안에 1페이지로 돌아오면 추가 목록 API 요청이 없는지 확인한다.
3. 검색어 없이 검색 화면을 열어 `search/movie` 요청이 없는지 확인한다. 검색어 A → B → A로 검색하고, 60초 안에 같은 검색어의 캐시가 재사용되는지 확인한다.
4. 영화 상세 → 목록 → 같은 영화 상세로 이동한다. 30초 안에 재방문하면 상세 API 요청이 추가되지 않는지 확인한다.
5. 상세 화면을 유지한 채 마지막 조회 성공 후 30초가 지나면 해당 key가 `fresh`에서 `stale`로 바뀌는지 확인한다. 시간 경과만으로 재요청되지는 않는다. 이후 화면을 나갔다 돌아오면 캐시를 표시하면서 재조회할 수 있다.
6. 처음 조회하는 페이지에 Network throttling을 적용해 로딩을 확인한다. 결과가 없는 검색어로 빈 결과를 확인하고 `/movies/0`에서 잘못된 번호 안내와 요청 차단을 확인한다.
7. Network의 Request blocking으로 TMDB API 요청을 차단한 뒤 캐시가 없는 페이지를 조회해 오류 UI를 확인한다. 기본 재시도가 끝날 때까지 기다린다. 차단을 해제하고 다시 시도를 눌러 성공 UI로 복구되는지 확인한다. 검증 후 throttling과 request blocking을 해제한다.

캐시 재사용 판단은 이미지 요청이 아니라 `movie/popular`, `search/movie`, `movie/{id}` API 요청을 기준으로 한다. 새로고침, stale 상태에서 창 포커스 복귀, 네트워크 재연결과 수동 재시도는 별도 요청을 일으킬 수 있다.
