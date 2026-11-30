import ky from "ky";
import { env } from "../config/env";

// baseUrl 끝에 /가 없으면 상대 경로가 마지막 경로(/v8)를 덮어쓰므로 /를 붙임
const apiBaseUrl = env.apiBaseUrl.endsWith("/")
  ? env.apiBaseUrl
  : `${env.apiBaseUrl}/`;

export const apiClient = ky.create({ baseUrl: apiBaseUrl });