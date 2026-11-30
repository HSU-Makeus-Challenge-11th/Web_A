// 내 정보 조회 응답에는 memberId가 없어서 토큰(JWT)의 payload에서 읽어 옴
// 서명 검증이 아니라 값을 읽기만 하므로, 토큰의 유효성은 서버가 확인함
export function getMemberIdFromToken(accessToken: string | null) {
  if (!accessToken) return null;

  try {
    const payload = accessToken.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64)) as Record<string, unknown>;
    const memberId = Number(decoded.memberId ?? decoded.sub ?? decoded.id);
    return Number.isInteger(memberId) && memberId > 0 ? memberId : null;
  } catch {
    return null;
  }
}
