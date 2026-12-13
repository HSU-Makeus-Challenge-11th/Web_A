import { apiClient } from "../api-client";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

interface MemberInfoResponse {
  isSuccess: boolean;
  code: string;
  message: string;
  result: MemberInfo | null;
}

function readMember(response: MemberInfoResponse) {
  if (!response.isSuccess || !response.result) {
    throw new Error(response.message || "회원 정보를 처리하지 못했어요.");
  }
  return response.result;
}

export async function getMyInfo() {
  return readMember(await apiClient.get("members/me").json<MemberInfoResponse>());
}

export async function updateMyInfo(nickname: string) {
  return readMember(await apiClient.patch("members/me", {
    json: { nickname },
  }).json<MemberInfoResponse>());
}
