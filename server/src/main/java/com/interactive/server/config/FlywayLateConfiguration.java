package com.interactive.server.config;

import org.flywaydb.core.Flyway;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import javax.sql.DataSource;
import java.sql.Connection;

/**
 * JPA(Hibernate)가 스키마를 만든 뒤 Flyway를 실행한다.
 * {@code Flyway} 타입 빈을 등록하면 Spring Boot가 {@code entityManagerFactory}와 순환 의존을 만들 수 있어,
 * {@link ApplicationRunner} 안에서만 마이그레이션한다.
 *
 * <p>로컬 H2는 PostgreSQL 전용 문법(gen_random_uuid, TIMESTAMPTZ 등)을 지원하지 않으므로
 * Flyway를 건너뛰고 Hibernate ddl-auto에 맡긴다.</p>
 */
@Configuration
public class FlywayLateConfiguration {

    @Bean
    @Order(1)
    ApplicationRunner interactiveFlywayMigrate(DataSource dataSource) {
        return args -> {
            if (isH2(dataSource)) {
                return;
            }
            Flyway.configure()
                    .dataSource(dataSource)
                    .locations("classpath:db/migration")
                    .baselineOnMigrate(true)
                    .load()
                    .migrate();
        };
    }

    private static boolean isH2(DataSource dataSource) {
        try (Connection connection = dataSource.getConnection()) {
            String url = connection.getMetaData().getURL();
            return url != null && url.toLowerCase().contains(":h2:");
        } catch (Exception e) {
            throw new IllegalStateException("데이터소스 확인 실패", e);
        }
    }
}
