import ky from "ky";
import { env } from "../config/env";

if (!env.umcApiBaseUrl) {
  throw new Error("UMC 백엔드 환경 변수가 필요해요.");
}

export const umcClient = ky.create({
  baseUrl: `${env.umcApiBaseUrl}/`,
});
