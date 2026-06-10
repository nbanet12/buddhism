package com.interactive.server.web.dto;

import java.util.List;

public record ScrapedNewsListResponse(
        List<ScrapedNewsSummaryResponse> items,
        int page,
        int size,
        long total
) {}
