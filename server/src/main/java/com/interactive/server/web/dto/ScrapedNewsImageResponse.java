package com.interactive.server.web.dto;

import com.fasterxml.jackson.databind.JsonNode;
public record ScrapedNewsImageResponse(
        String url,
        String role,
        String alt,
        int sortOrder
) {
    public static ScrapedNewsImageResponse from(JsonNode row) {
        return new ScrapedNewsImageResponse(
                JsonNodes.text(row, "url"),
                JsonNodes.text(row, "role"),
                JsonNodes.text(row, "alt"),
                row.path("sort_order").asInt(0)
        );
    }
}
