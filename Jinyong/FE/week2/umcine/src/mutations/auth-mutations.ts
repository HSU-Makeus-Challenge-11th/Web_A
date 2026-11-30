import { mutationOptions } from "@tanstack/react-query";
import { login } from "../api/auth/login";
import { signup } from "../api/members/signup";

// 요청 함수와 key처럼 화면과 상관없는 설정만 모아 둠
export const authMutations = {
  signup: () =>
    mutationOptions({
      mutationKey: ["auth", "signup"],
      mutationFn: signup,
    }),
  login: () =>
    mutationOptions({
      mutationKey: ["auth", "login"],
      mutationFn: login,
    }),
};
