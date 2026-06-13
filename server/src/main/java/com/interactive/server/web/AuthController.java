package com.interactive.server.web;

import com.interactive.server.repo.UserProfileRepository;
import com.interactive.server.domain.UserProfile;
import com.interactive.server.service.AuthLoginService;
import com.interactive.server.service.SupabaseAuthService;
import com.interactive.server.web.dto.LoginResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@Validated
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final SupabaseAuthService supabase;
    private final AuthLoginService authLogin;
    private final UserProfileRepository profiles;

    public AuthController(SupabaseAuthService supabase, AuthLoginService authLogin, UserProfileRepository profiles) {
        this.supabase = supabase;
        this.authLogin = authLogin;
        this.profiles = profiles;
    }

    @PostMapping(value = "/signup", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Object> signUp(@Valid @RequestBody SupabaseAuthService.SignUpRequest req) {
        return signUpInternal(req);
    }

    /**
     * Postman 등에서 Body를 x-www-form-urlencoded로 보낼 때(필드만 채우고 Raw JSON이 아닌 경우) 대비.
     */
    @PostMapping(value = "/signup", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public Map<String, Object> signUpForm(
            @RequestParam("email") @Email @NotBlank String email,
            @RequestParam("password") @NotBlank String password,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "marketingConsent", required = false) Boolean marketingConsent) {
        return signUpInternal(new SupabaseAuthService.SignUpRequest(email.trim(), password, name, marketingConsent));
    }

    private Map<String, Object> signUpInternal(SupabaseAuthService.SignUpRequest req) {
        Map<String, Object> res = supabase.signUp(req);

        // 가능한 경우: Supabase 응답 user.id를 app DB 프로필로 미러링한다.
        // 신규 가입자는 항상 일반 회원(USER)으로 생성한다.
        Object userObj = res.get("user");
        if (userObj instanceof Map<?, ?> userMap) {
            Object id = userMap.get("id");
            Object email = userMap.get("email");
            if (id instanceof String idStr && email instanceof String emailStr) {
                try {
                    UUID uid = UUID.fromString(idStr);
                    profiles.findById(uid).orElseGet(() -> {
                        UserProfile profile = new UserProfile(uid, emailStr);
                        profile.setRole("USER");
                        if (req.name() != null && !req.name().isBlank()) {
                            profile.setDisplayName(req.name().trim());
                        }
                        return profiles.save(profile);
                    });
                } catch (IllegalArgumentException ignored) {
                    // UUID가 아니면 생략
                }
            }
        }
        return res;
    }

    /**
     * 일반 사용자 로그인. 응답의 accessToken을 Authorization: Bearer 로 전달하면
     * 리소스 서버(Supabase JWKS)가 JWT를 검증한다.
     */
    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public LoginResponse login(@Valid @RequestBody SupabaseAuthService.LoginRequest req) {
        return authLogin.loginUser(req);
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public LoginResponse loginForm(
            @RequestParam("email") @Email @NotBlank String email,
            @RequestParam("password") @NotBlank String password) {
        return authLogin.loginUser(new SupabaseAuthService.LoginRequest(email.trim(), password));
    }

    /**
     * 어드민만 통과. {@code ADMIN_EMAILS} 또는 DB {@code user_profiles.role = ADMIN}.
     */
    @PostMapping(value = "/admin/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public LoginResponse adminLogin(@Valid @RequestBody SupabaseAuthService.LoginRequest req) {
        return authLogin.loginAdmin(req);
    }

    @PostMapping(value = "/admin/login", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public LoginResponse adminLoginForm(
            @RequestParam("email") @Email @NotBlank String email,
            @RequestParam("password") @NotBlank String password) {
        return authLogin.loginAdmin(new SupabaseAuthService.LoginRequest(email.trim(), password));
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) return Map.of("authenticated", false);
        String email = jwt.getClaimAsString("email");
        String displayName = null;
        try {
            UUID uid = UUID.fromString(jwt.getSubject());
            displayName = profiles.findById(uid).map(UserProfile::getDisplayName).orElse(null);
            if (email == null || email.isBlank()) {
                email = profiles.findById(uid).map(UserProfile::getEmail).orElse(null);
            }
        } catch (IllegalArgumentException ignored) {
            // sub가 UUID가 아니면 JWT 클레임만 사용
        }
        return Map.of(
                "authenticated", true,
                "sub", jwt.getSubject(),
                "email", email != null ? email : "",
                "displayName", displayName != null ? displayName : ""
        );
    }
}

