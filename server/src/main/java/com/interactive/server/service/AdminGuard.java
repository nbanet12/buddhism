package com.interactive.server.service;

import com.interactive.server.config.AppProperties;
import com.interactive.server.repo.UserProfileRepository;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Component
public class AdminGuard {
    private final Set<String> adminEmails;
    private final UserProfileRepository profiles;

    public AdminGuard(AppProperties props, UserProfileRepository profiles) {
        List<String> configured = props.admin() != null ? props.admin().emails() : List.of();
        this.adminEmails = new HashSet<>(configured == null ? List.of() : configured);
        if (props.admin() != null) {
            String seed = props.admin().seedEmail();
            if (seed != null && !seed.isBlank()) this.adminEmails.add(seed.trim());
        }
        this.profiles = profiles;
    }

    public boolean isAdmin(Jwt jwt) {
        UUID userId = null;
        try {
            userId = UUID.fromString(jwt.getSubject());
        } catch (Exception ignored) {
            // subject가 UUID가 아닐 수 있음
        }
        return isAdmin(jwt.getClaimAsString("email"), userId);
    }

    /**
     * 로그인 직후(JWT 없이) 또는 JWT 기반으로 동일한 기준으로 어드민 여부 판별.
     */
    public boolean isAdmin(String email, UUID userId) {
        if (userId != null) {
            var p = profiles.findById(userId).orElse(null);
            if (p != null && "ADMIN".equalsIgnoreCase(p.getRole())) return true;
        }
        return email != null && adminEmails.contains(email);
    }
}

