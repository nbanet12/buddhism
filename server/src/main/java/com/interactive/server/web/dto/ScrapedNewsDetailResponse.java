package com.interactive.server.web.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public record ScrapedNewsDetailResponse(
        String id,
        int displayNo,
        String source,
        int sourceIdxno,
        String url,
        String canonicalUrl,
        String title,
        String subheading,
        String description,
        String categoryClassification,
        String categorySection,
        String categoryBreadcrumb,
        String authorName,
        String authorEmail,
        String publishedAt,
        String updatedAt,
        Integer commentCount,
        String thumbnailUrl,
        String bodyHtml,
        String bodyText,
        List<ScrapedNewsImageResponse> images
) {
    public static ScrapedNewsDetailResponse from(JsonNode row, List<ScrapedNewsImageResponse> images, int displayNo) {
        JsonNode commentCount = row.get("comment_count");
        Integer count = commentCount == null || commentCount.isNull() ? null : commentCount.asInt();
        return new ScrapedNewsDetailResponse(
                JsonNodes.text(row, "id"),
                displayNo,
                JsonNodes.text(row, "source"),
                row.path("source_idxno").asInt(0),
                JsonNodes.text(row, "url"),
                JsonNodes.text(row, "canonical_url"),
                JsonNodes.text(row, "title"),
                JsonNodes.text(row, "subheading"),
                JsonNodes.text(row, "description"),
                JsonNodes.text(row, "category_classification"),
                JsonNodes.text(row, "category_section"),
                JsonNodes.text(row, "category_breadcrumb"),
                JsonNodes.text(row, "author_name"),
                JsonNodes.text(row, "author_email"),
                JsonNodes.text(row, "published_at"),
                JsonNodes.text(row, "updated_at"),
                count,
                JsonNodes.text(row, "thumbnail_url"),
                JsonNodes.text(row, "body_html"),
                JsonNodes.text(row, "body_text"),
                images
        );
    }
}
