package com.interactive.server.web.dto;

import java.util.Map;
import java.util.UUID;

/**
 * Supabase 패스워드 그랜트로 받은 JWT를 그대로 전달하되, 클라이언트용 필드명은 통일한다.
 */
public record LoginResponse(
        String accessToken,
        /** 없으면 null */
        String refreshToken,
        long expiresIn,
        String tokenType,
        UserSummary user,
        String role
) {
    public record UserSummary(UUID id, String email) {}

    @SuppressWarnings("unchecked")
    public static LoginResponse fromSupabaseTokenResponse(Map<String, Object> raw, String role) {
        String access = stringVal(raw.get("access_token"));
        if (access == null || access.isBlank()) {
            throw new IllegalStateException("auth response missing access_token");
        }
        String refresh = stringVal(raw.get("refresh_token"));
        if (refresh != null && refresh.isBlank()) refresh = null;
        long exp = longVal(raw.get("expires_in"));
        String tokenType = stringVal(raw.get("token_type"));
        if (tokenType == null || tokenType.isBlank()) tokenType = "bearer";

        Map<String, Object> userMap = (Map<String, Object>) raw.get("user");
        UserSummary user = parseUser(userMap);

        return new LoginResponse(access, refresh, exp, tokenType, user, role);
    }

    private static UserSummary parseUser(Map<String, Object> userMap) {
        if (userMap == null) throw new IllegalStateException("auth response missing user");
        String idStr = stringVal(userMap.get("id"));
        String email = stringVal(userMap.get("email"));
        if (idStr == null || email == null) {
            throw new IllegalStateException("auth response user missing id or email");
        }
        return new UserSummary(UUID.fromString(idStr), email);
    }

    private static String stringVal(Object o) {
        return o == null ? null : String.valueOf(o);
    }

    private static long longVal(Object o) {
        if (o instanceof Number n) return n.longValue();
        if (o instanceof String s && !s.isBlank()) return Long.parseLong(s);
        return 0L;
    }
}
