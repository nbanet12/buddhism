package com.interactive.server.config;

/**
 * 환경변수에 {@code .../rest/v1} 까지 붙어 있는 경우를 흔한 실수로 가정하고 프로젝트 루트 URL로 맞춘다.
 */
public final class SupabaseUrls {
    private SupabaseUrls() {}

    public static String normalizeProjectUrl(String url) {
        if (url == null) return null;
        String u = url.trim().replaceAll("/+$", "");
        if (u.endsWith("/rest/v1")) {
            u = u.substring(0, u.length() - "/rest/v1".length()).replaceAll("/+$", "");
        }
        return u;
    }

    /**
     * Supabase 비대칭(ES256 등) 세션 JWT 검증용 공개 키.
     * 레거시 {@code /auth/v1/keys} 는 키 집합이 달라 "Another algorithm expected" 가 날 수 있어
     * 기본값은 공식 {@code /.well-known/jwks.json} 이다.
     */
    public static String authJwksUri(String normalizedProjectRoot) {
        if (normalizedProjectRoot == null || normalizedProjectRoot.isBlank()) {
            throw new IllegalArgumentException("normalizedProjectRoot is required");
        }
        return normalizedProjectRoot.replaceAll("/+$", "") + "/auth/v1/.well-known/jwks.json";
    }

    /** PostgREST REST API 베이스 ({@code .../rest/v1/}) */
    public static String restV1Base(String url) {
        String root = normalizeProjectUrl(url);
        if (root == null || root.isBlank()) return "";
        return root.replaceAll("/+$", "") + "/rest/v1/";
    }

    /** PostgREST 필터 값 — {@code +}, {@code :} 등이 URL에서 깨지지 않도록 따옴표 처리 */
    public static String postgrestQuoted(String value) {
        if (value == null) return "\"\"";
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }
}
