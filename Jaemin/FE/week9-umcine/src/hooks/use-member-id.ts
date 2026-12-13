import { useAuthStore } from "@/stores/auth-store";

export function useMemberId() {
  return useAuthStore(({ accessToken }) => {
    const payload = accessToken?.split(".")[1];
    if (!payload) return null;

    try {
      const claims: unknown = JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/")));
      if (!claims || typeof claims !== "object" || !("sub" in claims) || typeof claims.sub !== "string") {
        return null;
      }

      const memberId = Number(claims.sub);
      return Number.isSafeInteger(memberId) && memberId > 0 ? memberId : null;
    } catch {
      return null;
    }
  });
}
