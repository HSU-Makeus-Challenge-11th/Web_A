"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLoginMutation } from "@/hooks/use-login-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_FORM = {
  email: "",
  password: "",
};

type LoginFormKey = keyof typeof DEFAULT_FORM;

const LABEL_CLASS = "mb-1.5 block text-sm font-semibold text-gray-900";
const INPUT_CLASS =
  "h-12 w-full rounded-lg border border-gray-200 bg-white pr-3 pl-10 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-900";
const ICON_CLASS =
  "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-60";

export function LoginPage() {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [form, setForm] = useState(DEFAULT_FORM);

  // 이미 로그인한 상태로 들어오면 홈으로 이동 (기존 beforeLoad redirect 대체)
  useEffect(() => {
    if (accessToken) {
      router.replace("/");
    }
  }, [accessToken, router]);

  const handleChangeField = (key: LoginFormKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const loginMutation = useLoginMutation();
  const canSubmit =
    EMAIL_REGEX.test(form.email.trim()) && form.password.length > 0;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <main className="flex justify-center px-4 pt-78 pb-20">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-107 flex-col gap-4"
      >
        <h1 className="mb-1 text-[28px] font-bold text-gray-900">로그인</h1>

        <div>
          <label htmlFor="login-email" className={LABEL_CLASS}>
            이메일
          </label>
          <div className="relative">
            <img
              src="/icons/movie-icons/mail.svg"
              alt=""
              className={ICON_CLASS}
            />
            <input
              id="login-email"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => handleChangeField("email", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className={LABEL_CLASS}>
            비밀번호
          </label>
          <div className="relative">
            <img
              src="/icons/movie-icons/lock.svg"
              alt=""
              className={ICON_CLASS}
            />
            <input
              id="login-password"
              type="password"
              placeholder="비밀번호"
              value={form.password}
              onChange={(e) => handleChangeField("password", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!canSubmit || loginMutation.isPending}
          className="mt-1 h-12 rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {loginMutation.isPending ? "로그인 중" : "로그인"}
        </button>

        <p className="text-center text-sm text-gray-500">
          처음이신가요?{" "}
          <Link href="/signup" className="font-semibold text-blue-600">
            회원가입
          </Link>
        </p>
      </form>
    </main>
  );
}
