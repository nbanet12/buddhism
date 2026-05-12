package com.interactive.server.config;

import org.flywaydb.core.Flyway;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import javax.sql.DataSource;

/**
 * JPA(Hibernate)가 스키마를 만든 뒤 Flyway를 실행한다.
 * {@code Flyway} 타입 빈을 등록하면 Spring Boot가 {@code entityManagerFactory}와 순환 의존을 만들 수 있어,
 * {@link ApplicationRunner} 안에서만 마이그레이션한다.
 */
@Configuration
public class FlywayLateConfiguration {

    @Bean
    @Order(1)
    ApplicationRunner interactiveFlywayMigrate(DataSource dataSource) {
        return args -> Flyway.configure()
                .dataSource(dataSource)
                .locations("classpath:db/migration")
                .baselineOnMigrate(true)
                .load()
                .migrate();
    }
}
