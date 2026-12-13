"use client";

import { useState } from "react";
import Link from "next/link";
import "./auth.css";
import { checkEmailDuplicate } from "@/api/members/check-email-duplicate";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import { useSignupMutation } from "@/hooks/use-signup-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 영문 대소문자, 숫자, 특수문자(!@#$%^&*)를 모두 포함해 8자 이상
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;

const DEFAULT_FORM = {
  email: "",
  nickname: "",
  password: "",
  passwordConfirm: "",
};

type DefaultFormKey = keyof typeof DEFAULT_FORM;
type DefaultFormValue = (typeof DEFAULT_FORM)[DefaultFormKey];

const DEFAULT_DUPLICATE_CHECK = {
  isChecking: false,
  isAvailable: false,
};

type DuplicateCheckKey = "email" | "nickname";

export function SignupPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [duplicateCheck, setDuplicateCheck] = useState({
    email: DEFAULT_DUPLICATE_CHECK,
    nickname: DEFAULT_DUPLICATE_CHECK,
  });

  const isEmailValid = EMAIL_REGEX.test(form.email.trim());
  const isNicknameValid =
    form.nickname.trim().length >= 2 && form.nickname.trim().length <= 12;
  const isPasswordValid = PASSWORD_REGEX.test(form.password);
  const isPasswordConfirmValid =
    form.passwordConfirm.length > 0 && form.password === form.passwordConfirm;

  // 입력을 시작한 필드에만 오류 표시
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const showNicknameError = form.nickname.length > 0 && !isNicknameValid;
  const showPasswordError = form.password.length > 0 && !isPasswordValid;
  const showPasswordConfirmError =
    form.passwordConfirm.length > 0 && !isPasswordConfirmValid;

  const isFormValid =
    isEmailValid && isNicknameValid && isPasswordValid && isPasswordConfirmValid;
  const canSubmit =
    isFormValid &&
    duplicateCheck.email.isAvailable &&
    duplicateCheck.nickname.isAvailable;

  const handleChangeField = (key: DefaultFormKey, value: DefaultFormValue) => {
    if (key === "email" || key === "nickname") {
      if (duplicateCheck[key].isChecking) return;
      // 확인한 값을 바꾸면 다시 중복 확인해야 함
      setDuplicateCheck((prev) => ({ ...prev, [key]: DEFAULT_DUPLICATE_CHECK }));
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckDuplicate = async (key: DuplicateCheckKey) => {
    const isValid = key === "email" ? isEmailValid : isNicknameValid;
    if (!isValid || duplicateCheck[key].isChecking) return;

    const label = key === "email" ? "이메일" : "닉네임";
    setDuplicateCheck((prev) => ({
      ...prev,
      [key]: { isChecking: true, isAvailable: false },
    }));

    try {
      const response =
        key === "email"
          ? await checkEmailDuplicate(form.email.trim())
          : await checkNicknameDuplicate(form.nickname.trim());
      const isAvailable = response.available;
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isAvailable },
      }));
      alert(
        isAvailable
          ? `사용할 수 있는 ${label}이에요.`
          : `이미 사용 중인 ${label}이에요.`,
      );
    } catch {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isAvailable: false },
      }));
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isChecking: false },
      }));
    }
  };

  const signupMutation = useSignupMutation();

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!canSubmit || signupMutation.isPending) return;
    
    signupMutation.mutate({
      email: form.email.trim(),
      nickname: form.nickname.trim(),
      password: form.password,
    });
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 disabled:bg-gray-100";
  const checkButtonClass =
    "shrink-0 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <main className="auth-page">
      <section className="auth-panel signup-panel">
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={signupMutation.isPending}>
          <div>
            <label htmlFor="email" className="mb-2 block font-medium">이메일</label>
            <div className="duplicate-row">
              <input id="email" name="email" type="email" autoComplete="email"
                className={inputClass} value={form.email} placeholder="name@example.com"
                disabled={duplicateCheck.email.isChecking}
                aria-invalid={showEmailError} aria-describedby="email-feedback"
                onChange={(e) => handleChangeField("email", e.target.value)} />
              <button type="button" className={checkButtonClass}
                disabled={!isEmailValid || duplicateCheck.email.isChecking}
                onClick={() => handleCheckDuplicate("email")}>
                {duplicateCheck.email.isChecking ? "확인 중" : "중복 확인"}
              </button>
            </div>
            <p id="email-feedback" aria-live="polite" className="auth-feedback">
              {showEmailError && <span className="text-red-600">올바른 이메일 형식을 입력해 주세요.</span>}
              {duplicateCheck.email.isAvailable && <span className="text-green-700">사용할 수 있는 이메일이에요.</span>}
            </p>
          </div>
          <div>
            <label htmlFor="nickname" className="mb-2 block font-medium">닉네임</label>
            <div className="duplicate-row">
              <input id="nickname" name="nickname" type="text" autoComplete="nickname"
                className={inputClass} value={form.nickname} placeholder="2–12자"
                disabled={duplicateCheck.nickname.isChecking}
                aria-invalid={showNicknameError} aria-describedby="nickname-feedback"
                onChange={(e) => handleChangeField("nickname", e.target.value)} />
              <button type="button" className={checkButtonClass}
                disabled={!isNicknameValid || duplicateCheck.nickname.isChecking}
                onClick={() => handleCheckDuplicate("nickname")}>
                {duplicateCheck.nickname.isChecking ? "확인 중" : "중복 확인"}
              </button>
            </div>
            <p id="nickname-feedback" aria-live="polite" className="auth-feedback">
              {showNicknameError && <span className="text-red-600">닉네임은 2~12자로 입력해 주세요.</span>}
              {duplicateCheck.nickname.isAvailable && <span className="text-green-700">사용할 수 있는 닉네임이에요.</span>}
            </p>
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block font-medium">비밀번호</label>
            <input id="password" name="password" type="password" autoComplete="new-password"
              className={inputClass} value={form.password} placeholder="8자 이상"
              aria-invalid={showPasswordError} aria-describedby="password-feedback"
              onChange={(e) => handleChangeField("password", e.target.value)} />
            <p id="password-feedback" className={`auth-feedback ${showPasswordError ? "text-red-600" : "text-[#929cad]"}`}>
              영문 대·소문자, 숫자, 특수문자를 모두 포함해 8자 이상 입력해 주세요
            </p>
          </div>
          <div>
            <label htmlFor="passwordConfirm" className="mb-2 block font-medium">비밀번호 확인</label>
            <input id="passwordConfirm" name="passwordConfirm" type="password" autoComplete="new-password"
              className={inputClass} value={form.passwordConfirm} placeholder="다시 입력"
              aria-invalid={showPasswordConfirmError} aria-describedby="password-confirm-feedback"
              onChange={(e) => handleChangeField("passwordConfirm", e.target.value)} />
            {showPasswordConfirmError && <p id="password-confirm-feedback" role="alert" className="mt-2 text-sm text-red-600">비밀번호가 일치하지 않아요.</p>}
          </div>
          <button type="submit" disabled={!canSubmit || signupMutation.isPending}
            className="auth-submit">
            {signupMutation.isPending ? "가입 중" : "가입하기"}
          </button>
        </fieldset>
      </form>
      <p className="auth-switch">이미 계정이 있나요? <Link href="/login">로그인</Link></p>
      </section>
    </main>
  );
}
