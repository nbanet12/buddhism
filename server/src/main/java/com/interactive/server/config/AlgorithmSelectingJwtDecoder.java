package com.interactive.server.config;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jwt.SignedJWT;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;

import java.text.ParseException;

/**
 * Supabase는 프로젝트 설정에 따라 세션 JWT를 HS256(레거시 JWT Secret) 또는 ES256 등(비대칭 JWKS)으로 서명한다.
 * JWKS만 쓰면 HS256 토큰에서 "no matching key(s) found" 가 나므로, 헤더 {@code alg} 로 디코더를 고른다.
 */
final class AlgorithmSelectingJwtDecoder implements JwtDecoder {
    private final JwtDecoder jwksDecoder;
    private final JwtDecoder hs256Decoder;

    AlgorithmSelectingJwtDecoder(JwtDecoder jwksDecoder, JwtDecoder hs256Decoder) {
        this.jwksDecoder = jwksDecoder;
        this.hs256Decoder = hs256Decoder;
    }

    @Override
    public Jwt decode(String token) throws JwtException {
        JWSAlgorithm alg;
        try {
            alg = (JWSAlgorithm) SignedJWT.parse(token).getHeader().getAlgorithm();
        } catch (ParseException e) {
            throw new JwtException("Malformed JWT", e);
        }
        if (alg != null && JWSAlgorithm.HS256.equals(alg)) {
            return hs256Decoder.decode(token);
        }
        return jwksDecoder.decode(token);
    }
}
