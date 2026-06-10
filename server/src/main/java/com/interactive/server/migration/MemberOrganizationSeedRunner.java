package com.interactive.server.migration;

import com.interactive.server.service.MemberOrganizationSeedService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(6)
public class MemberOrganizationSeedRunner implements ApplicationRunner {
    private final MemberOrganizationSeedService seedService;

    public MemberOrganizationSeedRunner(MemberOrganizationSeedService seedService) {
        this.seedService = seedService;
    }

    @Override
    public void run(ApplicationArguments args) {
        seedService.runIfNeeded();
    }
}
