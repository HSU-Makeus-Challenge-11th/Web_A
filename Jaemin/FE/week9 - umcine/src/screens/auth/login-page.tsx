"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthReady } from "@/app/auth-ready";
import { useLoginMutation } from "@/hooks/use-login-mutation";
import { useAuthStore } from "@/stores/auth-store";
import "./auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const router = useRouter();
  const authReady = useAuthReady();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [form, setForm] = useState({ email: "", password: "" });
  const loginMutation = useLoginMutation();
  const canSubmit = authReady && EMAIL_REGEX.test(form.email.trim()) && form.password.length > 0;

  useEffect(() => {
    if (authReady && accessToken) router.replace("/");
  }, [authReady, accessToken, router]);

  if (accessToken) return null;

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <main className="auth-page">
      <section className="auth-panel login-panel">
        <h1>로그인</h1>
        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">이메일</label>
            <div className="auth-icon-input">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>
              <input id="login-email" type="email" autoComplete="email" placeholder="name@example.com" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </div>
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">비밀번호</label>
            <div className="auth-icon-input">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/></svg>
              <input id="login-password" type="password" autoComplete="current-password" placeholder="비밀번호" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </div>
          </div>
          <button type="submit" className="auth-submit" disabled={!canSubmit || loginMutation.isPending}>
            {loginMutation.isPending ? "로그인 중" : "로그인"}
          </button>
        </form>
        <p className="auth-switch">처음이신가요? <Link href="/signup">회원가입</Link></p>
      </section>
    </main>
  );
}
