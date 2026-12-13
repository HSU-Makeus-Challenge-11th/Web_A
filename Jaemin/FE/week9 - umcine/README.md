# UMCine

기존 UMCine를 Next.js App Router로 옮긴 9주차 필수 미션입니다.

## 실행

```bash
pnpm install
pnpm dev
```

기존 프로젝트의 `.env.local`에 있는 값을 사용합니다. Next.js에서는 브라우저가 직접 호출하는 API의 환경 변수 이름에 `NEXT_PUBLIC_` 접두사를 붙입니다.

| 기존 이름 | Next.js 이름 |
| --- | --- |
| `VITE_TMDB_API_BASE_URL` | `NEXT_PUBLIC_TMDB_API_BASE_URL` |
| `VITE_TMDB_ACCESS_TOKEN` | `NEXT_PUBLIC_TMDB_ACCESS_TOKEN` |
| `VITE_API_BASE_URL` | `NEXT_PUBLIC_API_BASE_URL` |

## 필수 미션 기록

- [`src/app`](src/app)의 `page.tsx`와 `layout.tsx`로 홈, 영화 상세, 검색, 로그인, 회원가입, 마이페이지, 내 정보 수정 경로를 구성했습니다. 서버 페이지에서 `params`와 `searchParams`를 읽고, 화면의 링크와 이동에는 `next/link`와 `next/navigation`을 사용했습니다.
- [`src/app/layout.tsx`](src/app/layout.tsx)는 Server Component에서 공통 레이아웃과 메타데이터를 구성합니다. [`src/app/providers.tsx`](src/app/providers.tsx)는 React Query를 연결하고, 브라우저에서 실행되는 `useEffect`에서 Zustand 저장소를 복원합니다. [마이페이지 인증 경계](src/components/layout/authenticated-layout.tsx)는 복원이 끝난 뒤 로그인 여부를 확인합니다.
- Vite 플러그인 설정을 Next.js의 Turbopack 설정으로 옮겼습니다. 프로덕션 서버에서 7개 화면 경로, 검색어 URL 전달, 잘못된 영화 ID 안내, 404 응답과 Tailwind CSS 제공을 확인했습니다. `pnpm build`와 `pnpm lint`도 통과했습니다. 실제 계정을 사용하는 회원 기능은 검증 범위에 포함되지 않았습니다.

[Next.js 공식 Vite 마이그레이션 문서](https://nextjs.org/docs/app/guides/migrating/from-vite)
