package com.interactive.server.web;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * {@link ResponseStatusException}의 reason이 기본 오류 JSON의 {@code message}에 안 실리는 경우가 있어
 * 클라이언트가 항상 {@code message}로 원인을 읽을 수 있게 통일한다.
 */
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice
public class RestExceptionHandlers {

    private static final Logger log = LoggerFactory.getLogger(RestExceptionHandlers.class);

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadable(HttpMessageNotReadableException e) {
        log.warn("요청 본문 JSON 파싱 실패: {}", e.getMessage());
        return ResponseEntity.badRequest()
                .body(Map.of(
                        "status", 400,
                        "error", "Bad Request",
                        "message",
                        "요청 본문이 비었거나 JSON 형식이 아닙니다. POST로 Content-Type: application/json 과 "
                                + "{\"email\":\"...\",\"password\":\"...\"} 본문을 보내는지 확인하세요."
                ));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException e) {
        HttpStatusCode code = e.getStatusCode();
        String message = e.getReason();
        if (message == null || message.isBlank()) {
            message = code.toString();
        }
        String reasonPhrase = code instanceof HttpStatus hs ? hs.getReasonPhrase() : "Error";
        return ResponseEntity.status(code)
                .body(Map.of(
                        "status", code.value(),
                        "error", reasonPhrase,
                        "message", message
                ));
    }
}
