package com.interactive.server.service;

import com.interactive.server.domain.UserProfile;
import com.interactive.server.repo.UserProfileRepository;
import com.interactive.server.web.dto.LoginResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@Service
public class AuthLoginService {
    private final SupabaseAuthService supabase;
    private final AdminGuard adminGuard;
    private final UserProfileRepository profiles;

    public AuthLoginService(SupabaseAuthService supabase, AdminGuard adminGuard, UserProfileRepository profiles) {
        this.supabase = supabase;
        this.adminGuard = adminGuard;
        this.profiles = profiles;
    }

    public LoginResponse loginUser(SupabaseAuthService.LoginRequest req) {
        Map<String, Object> raw = supabase.login(req);
        mirrorProfile(raw);
        ParsedUser u = requireUser(raw);
        String role = adminGuard.isAdmin(u.email(), u.id()) ? "ADMIN" : "USER";
        return LoginResponse.fromSupabaseTokenResponse(raw, role);
    }

    public LoginResponse loginAdmin(SupabaseAuthService.LoginRequest req) {
        Map<String, Object> raw = supabase.login(req);
        ParsedUser u = requireUser(raw);
        if (!adminGuard.isAdmin(u.email(), u.id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        mirrorProfile(raw);
        return LoginResponse.fromSupabaseTokenResponse(raw, "ADMIN");
    }

    @SuppressWarnings("unchecked")
    private static ParsedUser requireUser(Map<String, Object> raw) {
        Object userObj = raw.get("user");
        if (!(userObj instanceof Map<?, ?> userMap)) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Auth response missing user");
        }
        Object id = userMap.get("id");
        Object email = userMap.get("email");
        if (!(id instanceof String idStr) || !(email instanceof String emailStr)) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Auth response user missing id or email");
        }
        try {
            return new ParsedUser(UUID.fromString(idStr), emailStr);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Auth response user id invalid");
        }
    }

    private record ParsedUser(UUID id, String email) {}

    @SuppressWarnings("unchecked")
    private void mirrorProfile(Map<String, Object> raw) {
        Object userObj = raw.get("user");
        if (!(userObj instanceof Map<?, ?> userMap)) return;
        Object id = userMap.get("id");
        Object email = userMap.get("email");
        if (!(id instanceof String idStr) || !(email instanceof String emailStr)) return;
        try {
            UUID uid = UUID.fromString(idStr);
            profiles.findById(uid).orElseGet(() -> profiles.save(new UserProfile(uid, emailStr)));
        } catch (IllegalArgumentException ignored) {
            // UUID가 아니면 생략
        }
    }
}
