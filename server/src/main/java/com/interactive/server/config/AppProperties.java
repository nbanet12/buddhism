package com.interactive.server.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Supabase supabase,
        Admin admin
) {
    public record Supabase(
            String url,
            String anonKey,
            String serviceRoleKey,
            String jwksUrl,
            /** 레거시 HS256 세션 JWT 검증용(Supabase 대시보드 JWT Secret). 비대칭 전용 프로젝트면 비워둔다. */
            String jwtSecret
    ) {}

    public record Admin(
            List<String> emails,
            String seedEmail,
            String seedPassword
    ) {
        public Admin {
            if (emails == null) emails = List.of();
            if (seedEmail == null || seedEmail.isBlank()) seedEmail = "admin@interactive.local";
            if (seedPassword == null || seedPassword.isBlank()) seedPassword = "000000";
        }
    }
}

