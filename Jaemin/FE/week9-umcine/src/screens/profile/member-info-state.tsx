"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/api/members/me";
import { useAuthStore } from "@/stores/auth-store";
import { HTTPError } from "ky";
import type { ReactNode } from "react";
import type { MemberInfo } from "@/api/members/me";

export function MemberInfoState({ children }: { children: (member: MemberInfo) => ReactNode }) {
  const token = useAuthStore((state) => state.accessToken);
  const query = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  if (!token) return <main className="profile-page"><p>로그인이 필요해요. <Link href="/login" className="text-blue-600 underline">로그인하기</Link></p></main>;
  if (query.isPending) return <main className="profile-page" role="status">회원 정보를 불러오는 중이에요.</main>;
  if (query.isError) {
    const expired = query.error instanceof HTTPError && [401, 403].includes(query.error.response.status);
    return <main className="profile-page"><p role="alert">{expired ? "인증을 확인하지 못했어요. 다시 로그인해 주세요." : "회원 정보를 불러오지 못했어요."}</p>
      {expired ? <Link href="/login" className="text-blue-600 underline">다시 로그인</Link> : <button type="button" onClick={() => query.refetch()} className="profile-primary">다시 시도</button>}
    </main>;
  }
  return children(query.data);
}
