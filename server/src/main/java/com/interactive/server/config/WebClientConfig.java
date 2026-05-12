package com.interactive.server.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {
    @Bean
    WebClient webClient() {
        // 기본 제한(256KB) 때문에 Supabase 응답이 커질 때를 대비해 버퍼만 조금 넉넉히.
        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(c -> c.defaultCodecs().maxInMemorySize(1024 * 1024))
                .build();
        return WebClient.builder().exchangeStrategies(strategies).build();
    }
}

