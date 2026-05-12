package com.interactive.server.migration;

import com.interactive.server.service.DefaultAdminSeedService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * DB에 ADMIN 역할 프로필이 없으면 기본 관리자(Supabase 사용자 + {@code user_profiles})를 만든다.
 * Flyway({@link com.interactive.server.config.FlywayLateConfiguration}) 이후에 실행된다.
 */
@Component
@Order(5)
public class DefaultAdminMigrationRunner implements ApplicationRunner {
    private final DefaultAdminSeedService defaultAdminSeedService;

    public DefaultAdminMigrationRunner(DefaultAdminSeedService defaultAdminSeedService) {
        this.defaultAdminSeedService = defaultAdminSeedService;
    }

    @Override
    public void run(ApplicationArguments args) {
        defaultAdminSeedService.runIfNeeded();
    }
}
