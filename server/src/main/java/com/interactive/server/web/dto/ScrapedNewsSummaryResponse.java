package com.interactive.server.web.dto;

import com.fasterxml.jackson.databind.JsonNode;
public record ScrapedNewsSummaryResponse(
        String id,
        int displayNo,
        String source,
        int sourceIdxno,
        String url,
        String title,
        String subheading,
        String description,
        String authorName,
        String publishedAt,
        String thumbnailUrl
) {
    public static ScrapedNewsSummaryResponse from(JsonNode row, int displayNo) {
        return new ScrapedNewsSummaryResponse(
                JsonNodes.text(row, "id"),
                displayNo,
                JsonNodes.text(row, "source"),
                row.path("source_idxno").asInt(0),
                JsonNodes.text(row, "url"),
                JsonNodes.text(row, "title"),
                JsonNodes.text(row, "subheading"),
                JsonNodes.text(row, "description"),
                JsonNodes.text(row, "author_name"),
                JsonNodes.text(row, "published_at"),
                JsonNodes.text(row, "thumbnail_url")
        );
    }
}
