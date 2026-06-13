package com.interactive.server.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.firewall.HttpFirewall;
import org.springframework.security.web.firewall.StrictHttpFirewall;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Objects;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    /**
     * 로그인·회원가입 등: JWT 리소스 서버를 타지 않는다. (Supabase 설정 여부와 무관하게 항상 등록)
     * — 토큰 없이 자격 증명만 보내는 엔드포인트이므로, 메인 체인의 {@code .authenticated()}에 걸리면 401이 난다.
     * — 만료된 Bearer가 붙어 있어도 이 체인에서는 검증하지 않는다.
     */
    /**
     * 공개 API: JWT 리소스 서버를 타지 않는다.
     * (만료/잘못된 Bearer가 붙어도 401/403이 나지 않도록 메인 체인과 분리)
     */
    @Bean
    WebSecurityCustomizer webSecurityCustomizer(HttpFirewall httpFirewall) {
        return (web) -> web.httpFirewall(httpFirewall);
    }

    @Bean
    HttpFirewall httpFirewall() {
        StrictHttpFirewall firewall = new StrictHttpFirewall();
        firewall.setAllowUrlEncodedPercent(true);
        firewall.setAllowUrlEncodedPeriod(true);
        return firewall;
    }

    @Bean
    @Order(1)
    SecurityFilterChain publicEndpointsWithoutJwt(HttpSecurity http) throws Exception {
        http.securityMatcher("/api/public/**")
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .cors(Customizer.withDefaults());
        return http.build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain authEndpointsWithoutJwt(HttpSecurity http) throws Exception {
        http.securityMatcher("/api/auth/**")
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .cors(Customizer.withDefaults());
        return http.build();
    }

    @Bean
    @Order(3)
    SecurityFilterChain mainSecurityFilterChain(HttpSecurity http, AppProperties props) throws Exception {
        boolean supabaseConfigured = isSupabaseConfigured(props);

        http.csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(eh -> eh
                        .authenticationEntryPoint((req, res, ex) -> res.sendError(HttpServletResponse.SC_UNAUTHORIZED))
                        .accessDeniedHandler((req, res, ex) -> res.sendError(HttpServletResponse.SC_FORBIDDEN))
                );

        if (!supabaseConfigured) {
            // 로컬 개발/초기 세팅 단계: Supabase 값이 없으면 서버가 부팅조차 못하는 문제 방지.
            // 이 모드에서는 전 엔드포인트를 열어둔다. (배포 전에는 반드시 Supabase 설정 후 인증 모드로)
            return http
                    .cors(Customizer.withDefaults())
                    .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                    .build();
        }

        return http
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/public/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/donations", "/api/inquiries").permitAll()
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth -> oauth
                        .bearerTokenResolver(publicAwareBearerTokenResolver())
                        .jwt(Customizer.withDefaults())
                )
                .build();
    }

    @Bean
    BearerTokenResolver publicAwareBearerTokenResolver() {
        DefaultBearerTokenResolver delegate = new DefaultBearerTokenResolver();
        return request -> {
            String path = request.getRequestURI();
            if (path != null && path.startsWith("/api/public/")) {
                return null;
            }
            return delegate.resolve(request);
        };
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origin-patterns}") String allowedOriginPatterns
    ) {
        List<String> parsed = java.util.Arrays.stream(allowedOriginPatterns.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        List<String> patterns = parsed.isEmpty()
                ? List.of("http://localhost:*", "http://127.0.0.1:*")
                : parsed;
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOriginPatterns(patterns);
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With"));
        c.setExposedHeaders(List.of("WWW-Authenticate"));
        c.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", c);
        return source;
    }

    @Bean
    @ConditionalOnExpression("'${app.supabase.url:}' != '' || '${app.supabase.jwksUrl:}' != ''")
    JwtDecoder jwtDecoder(AppProperties props) {
        String jwksUrl = props.supabase() != null ? props.supabase().jwksUrl() : null;
        if (jwksUrl == null || jwksUrl.isBlank()) {
            String supabaseUrl = props.supabase() != null ? props.supabase().url() : null;
            if (supabaseUrl == null || supabaseUrl.isBlank()) throw new IllegalStateException("SUPABASE_URL이 필요합니다.");
            jwksUrl = SupabaseUrls.authJwksUri(SupabaseUrls.normalizeProjectUrl(supabaseUrl));
        }
        String jwtSecret = props.supabase() != null ? props.supabase().jwtSecret() : null;
        try {
            return SupabaseJwtDecoders.forSupabase(jwksUrl, jwtSecret);
        } catch (java.net.MalformedURLException e) {
            throw new IllegalStateException("SUPABASE_JWKS_URL 형식이 올바르지 않습니다: " + jwksUrl, e);
        }
    }

    /**
     * Supabase JWT의 subject(sub)를 그대로 사용자 식별자로 쓰기 위한 유틸.
     * (컨트롤러에서 @AuthenticationPrincipal Jwt 로 꺼내서 jwt.getSubject() 사용)
     */
    public static String requireUserId(Jwt jwt) {
        return Objects.requireNonNull(jwt.getSubject(), "JWT sub is required");
    }

    private static boolean isSupabaseConfigured(AppProperties props) {
        if (props.supabase() == null) return false;
        String url = props.supabase().url();
        String jwks = props.supabase().jwksUrl();
        return (url != null && !url.isBlank()) || (jwks != null && !jwks.isBlank());
    }
}

