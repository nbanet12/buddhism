package com.interactive.server.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interactive.server.config.AppProperties;
import com.interactive.server.config.SupabaseUrls;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class SupabaseAuthService {
    private static final Logger log = LoggerFactory.getLogger(SupabaseAuthService.class);
    private static final ObjectMapper JSON = new ObjectMapper();

    private final WebClient web;
    private final AppProperties props;

    public SupabaseAuthService(WebClient web, AppProperties props) {
        this.web = web;
        this.props = props;
    }

    public Map<String, Object> signUp(SignUpRequest req) {
        String base = requireSupabaseUrl();
        String key = requireServiceRoleKeyOrAnon();

        Map<String, Object> body = new HashMap<>();
        body.put("email", req.email());
        body.put("password", req.password());
        Map<String, Object> metadata = new HashMap<>();
        if (req.name() != null && !req.name().isBlank()) {
            metadata.put("display_name", req.name().trim());
        }
        if (req.marketingConsent() != null) {
            metadata.put("marketing_consent", req.marketingConsent());
        }
        if (!metadata.isEmpty()) {
            body.put("data", metadata);
        }

        return web.post()
                .uri(base + "/auth/v1/signup")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + key)
                .header("apikey", key)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();
    }

    public Map<String, Object> login(LoginRequest req) {
        try {
            return fetchPasswordGrant(req.email(), req.password());
        } catch (WebClientResponseException e) {
            HttpStatus st = HttpStatus.resolve(e.getStatusCode().value());
            if (st == HttpStatus.BAD_REQUEST || st == HttpStatus.UNAUTHORIZED) {
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        formatSupabaseAuthFailure(e.getResponseBodyAsString())
                );
            }
            log.warn("Supabase 로그인 네트워크 오류: {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "인증 서버와 통신할 수 없습니다.");
        }
    }

    /**
     * 잘못된 자격 증명이면 empty, 그 외 네트워크/설정 오류는 예외.
     */
    public Optional<Map<String, Object>> tryPasswordLogin(String email, String password) {
        try {
            return Optional.ofNullable(fetchPasswordGrant(email, password));
        } catch (WebClientResponseException e) {
            HttpStatus st = HttpStatus.resolve(e.getStatusCode().value());
            if (st == HttpStatus.BAD_REQUEST || st == HttpStatus.UNAUTHORIZED) {
                return Optional.empty();
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Auth provider error");
        } catch (IllegalStateException e) {
            return Optional.empty();
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> fetchPasswordGrant(String email, String password) {
        String base = requireSupabaseUrl();
        String key = requireAnonKey();
        // GoTrue는 이 엔드포인트에 application/json 본문을 기대한다.
        // x-www-form-urlencoded만내면 서버 쪽에서 "Could not parse request body as JSON" 류 오류가 난다.
        return web.post()
                .uri(base + "/auth/v1/token?grant_type=password")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + key)
                .header("apikey", key)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("email", email, "password", password))
                .retrieve()
                .bodyToMono(Map.class)
                .block();
    }

    static String formatSupabaseAuthFailure(String body) {
        if (body == null || body.isBlank()) {
            return "이메일 또는 비밀번호가 올바르지 않습니다. (Supabase 응답 없음)";
        }
        String trimmed = body.trim();
        if (trimmed.startsWith("{")) {
            try {
                JsonNode n = JSON.readTree(trimmed);
                if (n.has("error_description") && n.get("error_description").isTextual()) {
                    return n.get("error_description").asText();
                }
                if (n.has("msg") && n.get("msg").isTextual()) {
                    return n.get("msg").asText();
                }
                if (n.has("message") && n.get("message").isTextual()) {
                    return n.get("message").asText();
                }
                if (n.has("error") && n.get("error").isTextual()) {
                    return n.get("error").asText();
                }
            } catch (Exception ignored) {
                // fall through
            }
        }
        return "이메일 또는 비밀번호가 올바르지 않습니다. anon 키·프로젝트 URL·계정 활성화(Supabase)를 확인하세요.";
    }

    /** 서비스 롤 키로 이메일 확인된 사용자를 생성한다. */
    public Map<String, Object> adminCreateConfirmedUser(String email, String password) {
        String base = requireSupabaseUrl();
        String key = requireServiceRoleKeyStrict();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> body = web.post()
                    .uri(base + "/auth/v1/admin/users")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + key)
                    .header("apikey", key)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of(
                            "email", email,
                            "password", password,
                            "email_confirm", true,
                            "user_metadata", Map.of("display_name", "admin")
                    ))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            return body;
        } catch (WebClientResponseException e) {
            HttpStatus st = HttpStatus.resolve(e.getStatusCode().value());
            if (st == HttpStatus.UNPROCESSABLE_ENTITY || st == HttpStatus.BAD_REQUEST) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Supabase 사용자 생성 실패: " + e.getResponseBodyAsString()
                );
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Auth provider error on admin create");
        }
    }

    private String requireSupabaseUrl() {
        String url = props.supabase() != null ? props.supabase().url() : null;
        if (url == null || url.isBlank()) throw new IllegalStateException("SUPABASE_URL이 필요합니다.");
        return SupabaseUrls.normalizeProjectUrl(url);
    }

    private String requireServiceRoleKeyStrict() {
        String sr = props.supabase() != null ? props.supabase().serviceRoleKey() : null;
        if (sr == null || sr.isBlank()) throw new IllegalStateException("SUPABASE_SERVICE_ROLE_KEY가 필요합니다.");
        return sr;
    }

    private String requireAnonKey() {
        String key = props.supabase() != null ? props.supabase().anonKey() : null;
        if (key == null || key.isBlank()) throw new IllegalStateException("SUPABASE_ANON_KEY가 필요합니다.");
        return key;
    }

    private String requireServiceRoleKeyOrAnon() {
        String sr = props.supabase() != null ? props.supabase().serviceRoleKey() : null;
        if (sr != null && !sr.isBlank()) return sr;
        return requireAnonKey();
    }

    public record SignUpRequest(
            @Email @NotBlank String email,
            @NotBlank String password,
            String name,
            Boolean marketingConsent
    ) {}

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password
    ) {}
}
