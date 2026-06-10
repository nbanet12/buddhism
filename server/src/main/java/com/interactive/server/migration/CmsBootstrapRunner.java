package com.interactive.server.migration;

import com.interactive.server.service.CmsBootstrapService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(7)
public class CmsBootstrapRunner implements ApplicationRunner {
    private final CmsBootstrapService bootstrap;

    public CmsBootstrapRunner(CmsBootstrapService bootstrap) {
        this.bootstrap = bootstrap;
    }

    @Override
    public void run(ApplicationArguments args) {
        bootstrap.runIfNeeded();
    }
}
