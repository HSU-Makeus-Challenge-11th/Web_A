# 9주차 Next.js

- `umcine-next/`: 7주차 UMCine(Vite + TanStack Router)를 Next.js 16 App Router로 옮긴 프로젝트
- 실습용 `nextjs-example/`은 레포 루트에 있음

## 🎯 핵심 키워드

### 프레임워크의 역할

**Next.js는 TanStack Router에 더해 어떤 기능을 제공하나요?**

TanStack Router는 "URL에 맞는 화면을 연결하고 이동을 관리하는" 라우터예요. 화면은 전부 브라우저에서 그려지고, 번들링은 Vite가, 서버는 별도 백엔드가 맡아요.
Next.js는 라우팅에 더해 아래 기능을 프레임워크 하나로 제공해요.

- 서버 렌더링: Server Component, 요청 시 렌더링(SSR), 빌드 시 생성(SSG), 부분 사전 렌더링(PPR)
- 빌드 도구와 개발 서버(Turbopack), 서버 런타임
- `next/image`, `next/font` 같은 이미지와 폰트 최적화
- `metadata` 기반 SEO와 Open Graph 태그 생성
- Route Handler와 Server Function 같은 백엔드 코드(풀스택)

UMCine로 비교하면, 기존에는 `index.html`이 빈 `<div id="root">`로 시작해 JS가 받아져야 화면이 보였어요. Next.js로 옮긴 뒤에는 빌드할 때 헤더, 정렬 버튼 같은 껍데기가 HTML로 미리 만들어져요(`○ /`).

**고객 대상 서비스와 사내 서비스 등 상황이 달라져도 Next.js가 항상 가장 좋은 선택일까요?**

아니에요.
- **Next.js가 잘 맞는 경우:** 검색 노출이 중요하거나 첫 화면 속도가 매출로 이어지는 고객 대상 서비스(쇼핑몰, 블로그, 랜딩 페이지)
- **SPA가 더 단순한 경우:** 로그인 뒤에만 쓰는 사내 어드민이나 대시보드처럼 SEO가 필요 없는 서비스. 이런 서비스는 Vite + 라우터 조합이 더 단순해요. Next.js를 쓰면 Node 서버 운영, 서버와 클라이언트 경계 관리, 하이드레이션 문제 같은 비용이 생겨요.
- UMCine처럼 토큰을 localStorage에 두는 구조는 서버가 로그인 상태를 모르기 때문에, 인증이 필요한 화면에서는 Next.js의 서버 기능을 거의 쓰지 못해요.

결국 "SEO, 첫 화면 성능, 서버 기능이 필요한가"를 기준으로 고르면 돼요.

### Server Component와 Client Component

**어떤 기준으로 나누면 좋을까요?**

- **Client Component:** `useState`, `useEffect`, 이벤트 핸들러, 브라우저 API(`localStorage`, `alert`, `window`), `usePathname` 같은 클라이언트 훅이 필요한 곳
- **Server Component:** 그 외. 데이터 조회, 정적 마크업, `metadata` export, 비밀 키를 쓰는 코드

UMCine에서는 아래처럼 나눴어요.
- `app/**/page.tsx`, `layout.tsx`, `Footer`: Server Component예요. `metadata`를 export하고, `params`를 `await`해요.
- `screens/*`(useQuery, useState 사용), `Header`(usePathname, zustand 사용), `AuthGuard`(useRouter 사용), `Providers`(QueryClientProvider): `"use client"`를 붙였어요.

`"use client"`는 "여기부터 클라이언트 번들"이라는 **경계 표시**라서, 경계 아래에서 import되는 컴포넌트에는 다시 붙일 필요가 없어요.

**`"use client"`를 `page.tsx` 최상단에 선언해도 될까요?**

동작은 해요. 하지만 두 가지를 잃어요.
1. 그 페이지가 import하는 모든 코드가 클라이언트 번들에 들어가서 JS가 커져요.
2. `metadata`, `generateMetadata`는 Server Component에서만 export할 수 있어서 같은 파일에서 쓸 수 없어요.

그래서 UMCine에서는 `page.tsx`를 서버로 두고, 화면 컴포넌트(`screens/*`)에만 `"use client"`를 붙였어요. 그 덕분에 페이지마다 `title`(예: "영화 검색 | UMCine")을 설정할 수 있었어요.

### 렌더링 방식

**`"use client"`가 붙은 Client Component는 브라우저에서만 렌더링될까요?**

아니에요. Client Component도 **처음 HTML은 서버(또는 빌드 시점)에서 만들어지고**, 브라우저에서 하이드레이션돼요. 그래서 렌더링 중에 `localStorage`를 읽으면 서버에서 오류가 나거나, 서버 HTML과 브라우저 첫 렌더가 달라져서 하이드레이션 경고가 생겨요.

UMCine에서 실제로 겪은 일이에요. 빌드할 때 `localStorage is not available` 경고가 났어요. zustand `persist`가 서버 렌더링 중에 `localStorage`에 접근했기 때문이에요. 그래서 이렇게 고쳤어요.
- `skipHydration: true`로 자동 복원을 끄고, `Providers`의 `useEffect`에서 `persist.rehydrate()` 호출
- `createJSONStorage(() => window.localStorage)`로 바꿔서 서버에서는 저장소를 만들지 않음

**SSR, SSG, ISR, ISSG**

| 방식 | 페이지를 만드는 시점 | 특징 | UMCine 예 |
| --- | --- | --- | --- |
| **SSG** (Static Site Generation) | 빌드할 때 한 번 | 가장 빠르고 CDN 캐시가 쉬워요. 데이터가 바뀌면 다시 빌드해야 해요 | `○ /login`, `○ /signup` |
| **SSR** (Server-Side Rendering) | 요청이 올 때마다 | 항상 최신 데이터예요. 매 요청마다 서버 비용이 들어요 | `◐ /movies/[movieId]`의 동적 부분 |
| **ISR** (Incremental Static Regeneration) | 빌드 시 생성 + 일정 시간마다 또는 요청 시 백그라운드에서 다시 생성 | SSG의 속도와 최신성을 절충해요. Next.js의 `revalidate`, `use cache` + `cacheLife` | 영화 상세를 1시간마다 갱신하는 식 |
| **ISSG** (Incremental SSG) | 빌드 때는 일부만, 나머지는 첫 요청 때 생성해 저장 | 페이지가 아주 많을 때 빌드 시간을 줄여요. ISR과 거의 같은 뜻으로 쓰이기도 해요 | `generateStaticParams`로 인기 영화만 미리 만들고 나머지는 첫 방문 때 생성 |

관계를 정리하면, SSG와 SSR이 "언제 만드나"의 두 끝이고, ISR과 ISSG는 그 사이에서 **정적 페이지를 점진적으로 만들거나 갱신하는** SSG의 확장이에요. Next.js 16의 PPR(`◐`)은 한 페이지 안에서 정적 껍데기(SSG)와 동적 부분(SSR)을 섞는 방식이에요.

## 💪 미션 기록: TanStack Router → Next.js 마이그레이션

### 라우트 대응

| TanStack Router | Next.js App Router |
| --- | --- |
| `routes/__root.tsx` (`<Outlet />`) | `app/layout.tsx` (`{children}`) |
| `routes/index.tsx` | `app/page.tsx` |
| `routes/movies.$movieId.tsx` | `app/movies/[movieId]/page.tsx` |
| `routes/search.tsx` (`validateSearch`) | `app/search/page.tsx` (+ `useSearchParams`) |
| `routes/login.tsx`, `signup.tsx` | `app/login/page.tsx`, `app/signup/page.tsx` |
| `routes/(auth-required)/route.tsx` (`beforeLoad`) | `app/(auth-required)/layout.tsx` + `AuthGuard` |
| `routes/(auth-required)/my/index.tsx`, `edit.tsx` | `app/(auth-required)/my/page.tsx`, `my/edit/page.tsx` |

기존 `src/pages`는 Next.js가 Pages Router 폴더로 인식하기 때문에 `src/screens`로 이름을 바꿨어요.

### TanStack Router API → Next.js API

| 기존 | 변경 |
| --- | --- |
| `<Link to="/movies/$movieId" params={{ movieId }}>` | `<Link href={`/movies/${id}`}>` (`next/link`) |
| `useNavigate()({ to: "/" })` | `useRouter().push("/")` |
| `useSearch({ from: "/search" })` | `useSearchParams().get("query")` |
| `useParams({ from: "/movies/$movieId" })` | page의 `params`를 `await`해서 prop으로 전달 |
| `useLocation().pathname` | `usePathname()` |
| `beforeLoad` + `redirect()`, `<Navigate />` | Client Component에서 `useEffect` + `router.replace()` |
| `main.tsx`의 `QueryClientProvider` | `"use client"` `Providers` 컴포넌트를 `layout.tsx`에서 감쌈 |

### 라이브러리와 설정 오류 수정

- **환경 변수:** `import.meta.env.VITE_*` → `process.env.NEXT_PUBLIC_*` (`.env.local` 키 이름도 변경)
- **Vite 전용 설정 삭제:** `vite.config.ts`, `index.html`, `main.tsx`, `routeTree.gen.ts`, router-plugin
- **QueryClient:** 모듈 최상단 생성 → `useState(() => new QueryClient())`. 서버에서 요청끼리 캐시를 공유하지 않게 하려는 거예요.
- **Cache Components 규칙:** `params`, `useSearchParams`, 동적 경로에서의 `usePathname`은 `<Suspense>` 안에서 읽어야 빌드가 통과해요.
- **ESLint:** `react-hooks/set-state-in-effect` 오류가 났어요. 검색어 동기화를 `useEffect` 안의 `setState`에서 "렌더링 중에 이전 값과 비교해 갱신"하는 방식으로 바꿨어요.

### 서버와 클라이언트 경계 핵심 코드

```tsx
// components/providers/providers.tsx
"use client";
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ ... }));

  // localStorage는 브라우저에만 있으므로 하이드레이션이 끝난 뒤 복원
  useEffect(() => {
    useAuthStore.persist.rehydrate();
    useBookmarkStore.persist.rehydrate();
    useViewSettingsStore.persist.rehydrate();
  }, []);
  ...
}
```

```ts
// stores/auth-store.ts
persist(..., {
  storage: createJSONStorage(() => window.localStorage), // 서버에서는 접근하지 않음
  skipHydration: true,
});

// 토큰 복원이 끝났는지 (서버에서는 항상 false)
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
```

```tsx
// app/movies/[movieId]/page.tsx (Server Component)
export default function MovieDetailRoute({ params }: PageProps<"/movies/[movieId]">) {
  return (
    <Suspense fallback={<MovieDetailFallback />}>
      <MovieDetailScreen params={params} />
    </Suspense>
  );
}

async function MovieDetailScreen({ params }) {
  const { movieId } = await params;
  return <MovieDetailPage movieId={movieId} />; // "use client" 화면
}
```

### 최종 확인 결과

- `pnpm build` 성공, `tsc` 통과, `pnpm lint` 오류 0개 (`<img>` 대신 `next/image`를 권장하는 경고 19개만 남음)

```
┌ ○ /
├ ○ /login
├   /movies/[movieId]
│ └ ◐ /movies/[movieId]
├ ○ /my
├ ○ /my/edit
├ ○ /search
└ ○ /signup
```

- 브라우저 확인 결과:
  - 영화 목록이 표시돼요.
  - 북마크를 추가한 뒤 새로고침해도 유지돼요(localStorage 복원).
  - 영화 상세 페이지 탭 제목이 "영화 상세 | UMCine"으로 나와요.
  - `/search?query=스파이더맨`에서 검색 결과 14편이 나와요.
  - 로그인하지 않고 `/my`에 들어가면 `/login`으로 이동해요.
  - 콘솔 오류는 없어요.
  - 로그인 후 헤더가 "마이페이지"로 바뀌고 새로고침해도 유지돼요. 마이페이지, 정보 수정, 즐겨찾기, 평점 등록·수정·삭제도 동작해요.

## 📢 학습 후기

Next.js에서는 Client Component도 서버에서 먼저 렌더링된다는 것을 UMCine의 localStorage 하이드레이션 문제를 고치며 체감했다.
`"use client"` 경계를 화면 단위로 좁히고 page는 서버에 두니 metadata와 Suspense를 함께 쓸 수 있어 구조가 더 명확해졌다.
