package com.interactive.server.config;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.proc.ConfigurableJWTProcessor;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import javax.crypto.spec.SecretKeySpec;
import java.net.MalformedURLException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Supabase 세션 JWT는 ES256(비대칭)인 경우가 많다.
 * Spring 기본 {@link NimbusJwtDecoder#withJwkSetUri(String)} 내부 키 선택기가 RS256 위주일 때
 * "Another algorithm expected, or no matching key(s) found" 가 나므로, 허용 알고리즘을 명시한다.
 */
public final class SupabaseJwtDecoders {
    private SupabaseJwtDecoders() {}

    /**
     * @param optionalJwtSecret 비어 있지 않으면 HS256 토큰은 대칭 키로, 그 외 alg 는 JWKS로 검증한다.
     */
    public static JwtDecoder forSupabase(String jwksUri, String optionalJwtSecret) throws MalformedURLException {
        JwtDecoder jwks = forJwksUri(jwksUri);
        if (optionalJwtSecret == null || optionalJwtSecret.isBlank()) {
            return jwks;
        }
        return new AlgorithmSelectingJwtDecoder(jwks, forHs256Secret(optionalJwtSecret.trim()));
    }

    public static JwtDecoder forJwksUri(String jwksUri) throws MalformedURLException {
        JWKSource<SecurityContext> jwkSource = new RemoteJWKSet<>(new URL(jwksUri.trim()));
        ConfigurableJWTProcessor<SecurityContext> processor = new DefaultJWTProcessor<>();
        Set<JWSAlgorithm> algorithms = new LinkedHashSet<>();
        algorithms.add(JWSAlgorithm.ES256);
        algorithms.add(JWSAlgorithm.ES384);
        algorithms.add(JWSAlgorithm.ES512);
        algorithms.add(JWSAlgorithm.RS256);
        algorithms.add(JWSAlgorithm.RS384);
        algorithms.add(JWSAlgorithm.RS512);
        algorithms.add(JWSAlgorithm.PS256);
        algorithms.add(JWSAlgorithm.PS384);
        algorithms.add(JWSAlgorithm.PS512);
        processor.setJWSKeySelector(new JWSVerificationKeySelector<>(algorithms, jwkSource));
        NimbusJwtDecoder decoder = new NimbusJwtDecoder(processor);
        decoder.setJwtValidator(JwtValidators.createDefault());
        return decoder;
    }

    private static JwtDecoder forHs256Secret(String jwtSecret) {
        var key = new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        decoder.setJwtValidator(JwtValidators.createDefault());
        return decoder;
    }
}
